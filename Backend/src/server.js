import app from "./app.js";
import env from "./utils/env.js";
import { scheduleRentalPurge } from "./models/rentals.js";

app.listen(env.server.port, () => {
  console.log(`Backend running on port ${env.server.port}`)
})

scheduleRentalPurge();
