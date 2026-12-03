# Technical architecture

React Navigation hosts screens in src/App.js. Shared React state in useResQLink coordinates actions and serialized writes. Expo SQLite stores settings and immutable packet envelopes. Transport status updates are monotonic. Expo Location supplies optional foreground coordinates with a timeout. Transport selection is isolated behind src/integration/transport.js.

UI → application hook → SQLite
Application hook → transport adapter → Account 2 services
Transport events → validation → SQLite → UI

Native Android splash uses generated PNG assets. The logo combines a signal arc, assistance cross and availability dot. Navigation transitions provide motion. Controls have accessible labels and large targets.

Current limitations include a textual topology view, unencrypted storage, no background delivery, no automatic retry scheduler, and no AI integration. Native accessibility, screen rotation and lifecycle testing remain pending.
