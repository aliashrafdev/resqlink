import React, { useState } from 'react'
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { NavigationContainer, DarkTheme } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import * as Location from 'expo-location'
import { Radio, Shield, MessageCircle, MapPin } from 'lucide-react-native'
import { useResQLink } from './data/useResQLink'
import { categories, roles, statuses } from './integration/protocol.cjs'

const Stack = createNativeStackNavigator()
const colors = { background: '#091323', card: '#122238', text: '#F3F7FF', primary: '#38BDF8', border: '#28415A', notification: '#EF4444' }
const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, ...colors } }
function Button({ title, onPress, danger, disabled }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled} onPress={onPress} style={({ pressed }) => [s.button, danger && { backgroundColor: '#EF4444' }, { opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}><Text style={s.buttonText}>{title}</Text></Pressable>
}
function Card({ children }) { return <View style={s.card}>{children}</View> }
function Field(props) { return <TextInput placeholderTextColor="#A8BCD2" style={s.input} {...props} /> }
export default function App() {
  const app = useResQLink()
  const [name, setName] = useState('')
  const [role, setRole] = useState('victim')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState('Medical')
  const [location, setLocation] = useState(null)
  const [busy, setBusy] = useState(false)
  async function run(action) {
    setBusy(true)
    try { await action() } catch (e) { Alert.alert('Unable to complete', e.message) }
    finally { setBusy(false) }
  }
  async function gps() {
    const permission = await Location.requestForegroundPermissionsAsync()
    if (permission.status !== 'granted') throw new Error('Location permission denied. You can send without coordinates.')
    const result = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Location timed out. Try outdoors or send without coordinates.')), 15000)),
    ])
    setLocation({ latitude: result.coords.latitude, longitude: result.coords.longitude, accuracy: result.coords.accuracy, capturedAt: result.timestamp })
  }
  if (!app.ready) return <SafeAreaProvider><View style={s.loading}><Radio color="#38BDF8" size={64}/><Text style={s.title}>ResQLink</Text><Text style={s.text}>Every Signal Saves a Life.</Text>{app.error ? <Text style={s.text}>{app.error}</Text> : <ActivityIndicator color="#38BDF8"/>}</View></SafeAreaProvider>
  const profile = (navigation) => <>
    <Shield color="#38BDF8" size={48}/><Text style={s.title}>Stay connected.</Text><Text style={s.text}>Choose your role. Signals and location stay on this device until shared through the active transport.</Text>
    <Field accessibilityLabel="Display name" placeholder={app.settings.name || 'Display name'} maxLength={40} value={name} onChangeText={setName}/>
    {roles.map(r => <Button key={r} title={(role === r ? '✓ ' : '') + r} onPress={() => setRole(r)}/>)}
    <Button title="Save profile" disabled={busy} onPress={() => run(async () => { await app.saveProfile(name.trim() || app.settings.name || 'Anonymous', role); navigation.navigate('Home') })}/>
    <Text style={s.text}>Experimental prototype. Demo transport is active. Radio delivery and AI classification await integration.</Text>
  </>
  const screens = {
    Onboarding: ({ navigation }) => profile(navigation),
    Home: ({ navigation }) => <>
      <Radio color="#38BDF8" size={40}/><Text style={s.title}>Every signal{ '\n' }counts.</Text><Text style={s.text}>{app.settings.name} · {app.settings.role}</Text>
      <Card><Text style={s.heading}>{app.peers.length} demo peers</Text><Text style={s.text}>{app.rows.length} saved signals · Offline storage ready</Text></Card>
      <Button title="SOS · I need help" danger onPress={() => navigation.navigate('SOS')}/>
      {['Nearby', 'Mesh', 'Messages', 'Tracking', 'Responder', 'Settings'].map(page => <Button key={page} title={page} onPress={() => navigation.navigate(page)}/>)}
    </>,
    SOS: ({ navigation }) => <>
      <Text style={s.title}>Request help</Text><Text style={s.text}>Describe your situation. Confirm before saving your emergency signal.</Text>
      <Button title={'Category · ' + category} onPress={() => navigation.navigate('Category')}/>
      <Field accessibilityLabel="Emergency details" multiline placeholder="What happened? Include a landmark." maxLength={500} value={body} onChangeText={setBody}/>
      <Button title="Get GPS coordinates" disabled={busy} onPress={() => run(gps)}/>
      <Text style={s.text}>{location ? location.latitude.toFixed(5) + ', ' + location.longitude.toFixed(5) : 'Coordinates unavailable. You can still send.'}</Text>
      {location && <Button title="Remove coordinates" onPress={() => setLocation(null)}/>}
      <Button title="Confirm SOS" danger disabled={busy} onPress={() => Alert.alert('Create SOS?', 'Your details and selected coordinates will be shared with peers.', [{ text: 'Cancel' }, { text: 'Create SOS', onPress: () => run(async () => { await app.send({ kind: 'sos', body, category, location }); setBody(''); navigation.navigate('Tracking') }) }])}/>
    </>,
    Category: ({ navigation }) => <><Text style={s.title}>What do you need?</Text>{categories.map(c => <Button key={c} title={c} onPress={() => { setCategory(c); navigation.goBack() }}/>)}</>,
    Nearby: () => <><Text style={s.title}>Nearby devices</Text><Text style={s.text}>Demo discovery generates two simulated peers.</Text><Button title="Discover demo peers" onPress={app.discover}/>{app.peers.map(p => <Card key={p.id}><Text style={s.heading}>{p.name}</Text><Text style={s.text}>{p.role} · simulated</Text></Card>)}</>,
    Mesh: () => <><Text style={s.title}>Signal network</Text><Text style={s.text}>Simulated topology updates after discovery.</Text><Radio size={64} color="#38BDF8"/><Text style={s.heading}>Your device</Text>{app.links.map((link, i) => <Card key={i}><Text style={s.text}>{link.join(' → ')}</Text></Card>)}<Button title="Refresh demo topology" onPress={app.discover}/></>,
    Messages: () => <><MessageCircle color="#38BDF8" size={36}/><Text style={s.title}>Community channel</Text><Field accessibilityLabel="Message" placeholder="Write a message to all peers" multiline maxLength={500} value={body} onChangeText={setBody}/><Button title="Send message" disabled={busy || !body.trim()} onPress={() => run(async () => { await app.send({ kind: 'chat', body: body.trim() }); setBody('') })}/>{app.rows.filter(r => r.packet.kind === 'chat').map(renderRow)}</>,
    Tracking: () => <><Text style={s.title}>Your requests</Text>{app.rows.filter(r => r.packet.kind === 'sos' && r.direction === 'outgoing').map(renderRow)}<Text style={s.text}>Acknowledgement records peer intent. Rescue arrival remains unverified.</Text></>,
    Responder: () => <><Text style={s.title}>Response desk</Text><Button title="Load simulated incoming SOS" onPress={() => app.transport.injectScenario?.()}/>{app.rows.filter(r => r.packet.kind === 'sos' && r.direction === 'incoming').map(renderRow)}</>,
    Settings: ({ navigation }) => profile(navigation),
  }
  function renderRow(row) {
    const p = row.packet
    const ack = app.rows.find(r => r.packet.kind === 'ack' && r.packet.requestId === p.id && r.transport === row.transport)
    return <Card key={p.id}><Text style={s.heading}>{p.category || p.senderName}</Text><Text style={s.text}>{p.body}</Text><Text style={s.small}>{new Date(p.createdAt).toLocaleString()} · {row.transport}</Text>
      {p.location && <Text style={s.text}>{p.location.latitude.toFixed(5)}, {p.location.longitude.toFixed(5)}</Text>}
      <Text style={s.text}>{ack ? 'Acknowledged by ' + ack.packet.senderName : statuses[row.status]}</Text>
      {row.direction === 'outgoing' && row.status < 2 && <Button title="Retry delivery" onPress={() => app.retry(row)}/>}
      {p.kind === 'sos' && !ack && row.direction === 'outgoing' && <Button title="Simulate responder acknowledgement" onPress={() => app.transport.simulateAcknowledgement?.(p.id)}/>}
      {p.kind === 'sos' && !ack && row.direction === 'incoming' && app.settings.role !== 'victim' && <Button title="Acknowledge request" disabled={busy} onPress={() => run(() => app.send({ kind: 'ack', requestId: p.id }))}/>}
    </Card>
  }
  return <SafeAreaProvider><NavigationContainer theme={theme}><Stack.Navigator initialRouteName={app.settings.role ? 'Home' : 'Onboarding'} screenOptions={{ headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.text, animation: 'slide_from_right' }}>
    {Object.entries(screens).map(([key, Screen]) => <Stack.Screen key={key} name={key}>{props => <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}><Text accessibilityRole="alert" style={s.badge}>SIMULATION · Experimental prototype</Text>{app.networkError ? <Text style={s.text}>{app.networkError}</Text> : null}<Screen {...props}/></ScrollView>}</Stack.Screen>)}
  </Stack.Navigator></NavigationContainer></SafeAreaProvider>
}
const s = StyleSheet.create({
  page: { padding: 24, paddingBottom: 48, gap: 16, flexGrow: 1, backgroundColor: colors.background },
  loading: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: 20 },
  title: { color: colors.text, fontSize: 36, fontWeight: '800', letterSpacing: -1 },
  heading: { color: colors.text, fontSize: 21, fontWeight: '700' },
  text: { color: '#CBD9E9', fontSize: 17, lineHeight: 25 },
  small: { color: '#A8BCD2', fontSize: 13 },
  badge: { color: '#38BDF8', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 20, gap: 12, borderColor: colors.border, borderWidth: 1 },
  input: { color: colors.text, backgroundColor: colors.card, padding: 18, borderRadius: 14, fontSize: 18, minHeight: 58 },
  button: { backgroundColor: '#38BDF8', minHeight: 56, borderRadius: 14, padding: 16, justifyContent: 'center' },
  buttonText: { color: '#091323', fontSize: 17, fontWeight: '800', textAlign: 'center' },
})
