# Prado

Car Level plus a Camp screen, for a car with a Camping ESP32 node. Same levelling as Car Level (built from the same
source and published together), with:

- Camp: aux battery, starter, both fridge sides, water and temperatures from the node's read-only
  `/api/v1/telemetry`, every 5 s while the screen is open. Android Chrome reads it after its one-time "devices on your
  local network" prompt; iPhones get a link to the node's own page (Safari blocks the read).

Settings stay in the browser on the phone. On first open it copies Car Level's profiles from the same phone.
Read-only advice on a screen.
