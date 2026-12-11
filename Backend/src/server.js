import app from "./app.js";
import env from "./utils/env.js";
import { runDaily } from "./utils/daily.js";
import { purgeOldRentals } from "./models/rentals.js";
import { purgeScrappedBuggies } from "./models/buggies.js";
import { purgeExpiredSessions } from "./models/sessions.js";

app.listen(env.server.port, () => {
  console.log(`Backend running on port ${env.server.port}`)
})

runDaily("purged old rentals", purgeOldRentals);
runDaily("deleted scrapped buggies", purgeScrappedBuggies);
runDaily("deleted expired sessions", purgeExpiredSessions);
