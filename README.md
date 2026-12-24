# Prado

Car Level plus a Camp screen, for a car with a Camping ESP32 node. Same levelling as Car Level (built from the same
source and published together), with:

- Camp: aux battery, starter, both fridge sides, water and temperatures from the node's read-only
  `/api/v1/telemetry`, every 5 s while the screen is open. Android Chrome reads it after its one-time "devices on your
  local network" prompt; iPhones get a link to the node's own page (Safari blocks the read).

Settings stay in the browser on the phone. On first open it copies Car Level's profiles from the same phone.
Checklists and trip notes (Settings > Checklists and trip notes): tick lists for packing and driving off, trip notes,
export as text. Share one list with another phone as a link or QR code. QR codes: `qrcode.js` by Kazuhiko Arase, MIT
(`LICENSE-qrcode.txt`).

Read-only advice on a screen.

Tyre pressures (Settings > Tyre pressures): an air-down guide from your own road pressures, with a 4 psi check. Starting
points from Cooper Tires, 4X4 Australia, Unsealed 4X4 and Tyrepower guides, for light truck tyres. Read-only advice.

Which way to park: when turning the car on the spot would need noticeably less lift, or make your levellers fit, the
level screen says so ("Nose about 45° right"). Side-on to a slope needs the least lift, because a car is narrower than
it is long. Settings > How you sleep (along or across the car) adds head-uphill advice when nothing fits.

Drive (the Level | Drive switch): side slope and up or down while driving, in whole degrees with words. Uses the gyro,
accelerometer and GPS speed (to take the lean of a bend back out). Indication only, about ±1°: it never warns and never
says what's safe. Needs camp level set first.
