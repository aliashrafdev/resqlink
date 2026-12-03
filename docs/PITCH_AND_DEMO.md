# ResQLink presentation and live demo

## Slide 1 — Every Signal Saves a Life
When connectivity fails, a person still needs a way to describe their emergency and share their location.

## Slide 2 — One signal, shared context
ResQLink combines SOS categories, optional coordinates, local history and a responder workflow in an Android application.

## Slide 3 — Offline foundation
SQLite persists signals before transmission. A transport adapter connects the interface to Account 2's networking implementation. Retries retain message identity.

## Slide 4 — Live demonstration
Open Home and state that demo transport is active. Create a Medical SOS with a landmark. Show saved tracking. Discover simulated peers. Retry the signal. Simulate acknowledgement and show the state change. Switch to responder, load a demo SOS and acknowledge it. Restart the application to demonstrate persistence only after validating that behavior on a device.

## Slide 5 — Engineering and ownership
Account 1 built the application and storage. Account 2 owns networking, forwarding and classification. ChatGPT assisted development. Radio forwarding and AI results should be demonstrated only after real integration and testing.

## Slide 6 — Next milestone
Two-device delivery, relay validation, authenticated acknowledgements and Android lifecycle testing.

## Two-minute script
“We are presenting ResQLink, Every Signal Saves a Life, for our MLH hackathon. Our goal is emergency communication when internet connectivity is unavailable. This build demonstrates the local application workflow with a clearly labeled transport simulator.

I create an SOS, select a category and optionally include coordinates. The signal is saved on this device before transmission. Here is its status in tracking. Demo discovery adds simulated peers. A retry now produces simulated delivery events. A responder acknowledgement is shown separately from delivery.

The response desk lets a volunteer or responder review an incoming request and acknowledge it. SQLite retains the message history. The networking boundary lets our second development track add real radio transport without replacing the UI.

Our current limitations include pending physical-device networking validation and AI classification integration. This is an experimental prototype. Our next milestone is repeatable two-phone delivery with verified acknowledgements.”
