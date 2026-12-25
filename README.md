# Prado

Car Level plus a Camp screen, for a car with a Camping ESP32 node. Same levelling as Car Level (built from the same
source and published together), with:

- Camp: aux battery, starter, both fridge sides, water and temperatures from the node's read-only
  `/api/v1/telemetry`, every 5 s while the screen is open. Android Chrome reads it after its one-time "devices on your
  local network" prompt; iPhones get a link to the node's own page (Safari blocks the read).

Settings stay in the browser on the phone. On first open it copies Car Level's profiles from the same phone.
Checklists and trip notes (Camp > Checklists): tick lists for packing and driving off, trip notes,
export as text. Share one list with another phone as a link or QR code. QR codes: `qrcode.js` by Kazuhiko Arase, MIT
(`LICENSE-qrcode.txt`).

Read-only advice on a screen.

Tyre pressures (Camp > Tyre pressures): an air-down guide from your own road pressures, with a 4 psi check. Starting
points from Cooper Tires, 4X4 Australia, Unsealed 4X4 and Tyrepower guides, for light truck tyres. Read-only advice.

Which way to park: when turning the car on the spot would need noticeably less lift, or make your levellers fit, the
level screen says so ("Nose about 45° right"). Side-on to a slope needs the least lift, because a car is narrower than
it is long. Settings > How you sleep (along or across the car) adds head-uphill advice when nothing fits.

Drive (the Drive tab): side slope and up or down while driving, in whole degrees with words. Uses the gyro,
accelerometer and GPS speed (to take the lean of a bend back out). Indication only, about ±1°: it never warns and never
says what's safe. Needs camp level set first.

Tabs along the bottom: Level, Drive, Camp, Trip and More. Drive keeps recording while you look at another tab.

Camp:

- Light and moon: sunset, last light, how long until dark, how much of the moon is lit, and the next moonrise and
  moonset.
- Sun: first light, sunrise, sunset and last light where you are, the moon, which side of the car the sun is on for the
  rest of the day, and which way round keeps the afternoon sun off the awning side. Same sun maths as the in-car dash.
- Solar: where to point a portable solar panel, and with the phone lying on the panel, how far to swing and tilt it.
- Slope: sight a slope through the camera and read the angle above or below level. Indication only, about ±1°.
- Camp status, Checklists and Tyre pressures.

Trip:

- Pins: drop one where you are with a kind (camp, water, junction or other), a name, a note and a photo. Photos are
  made smaller and lose the camera's own data; they stay on the phone until you send them.
- Way back: an arrow and distance to a pin or a spot you saved on the SOS screen.
- Drive log, and each drive's climb and descent from the GPS height.
- Rattle finder: the strongest shake the motion sensor feels, by speed, and against one turn of the wheels if you put
  in the tyre height. It only sees shakes up to about half the sensor's rate (about 30 Hz on most phones). Numbers
  only: it doesn't say what's wrong.
- Send to the Garage: drives, pins and new photos as one file you send to yourself.

More: Settings, Install, and what's kept on the phone.

Compass readings are corrected from magnetic to true north with the World Magnetic Model 2025 (NOAA NCEI and BGS,
public domain). In Drive, Ride shows how rough each kilometre was, and the Drive log keeps each drive on the phone
(side slope, climb, roughness, tyre pressures and a note) until you choose to send it as a file.
