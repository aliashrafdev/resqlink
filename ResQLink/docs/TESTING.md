# Testing report

Protocol tests were executed with Node's built-in runner. Raw output is in test-output.txt. Checks cover GPS absence, invalid GPS, role-limited acknowledgements, payload size and blank messages.

Dependency installation encountered an initial Lucide React peer mismatch. Lucide was updated to 0.577.0. Subsequent registry access was blocked by environment policy. Dependency compatibility, Metro bundling and native execution remain unverified. No Android SDK or adb was found. No APK was built.

## Device acceptance
1. Install a custom development build and complete onboarding.
2. Create SOS with denied GPS permission. Confirm it appears in tracking.
3. Relaunch and verify profile and SOS persistence.
4. Discover demo peers and retry a queued packet. Verify simulated delivery.
5. Simulate acknowledgement and confirm the tracking update.
6. Switch to responder, load a simulated SOS and acknowledge it.
7. Send messages and verify restart persistence.
8. Check location capture outdoors, font scaling, TalkBack, small screens and keyboard scrolling.
9. Integrate Account 2 and run all two-device tests in INTEGRATION.md.

Simulator delivery is only an in-process event. Native SQLite, GPS and all UI workflows require device verification.
