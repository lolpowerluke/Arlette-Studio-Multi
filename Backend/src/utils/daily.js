const DAY_MS = 86_400_000;

/** Runs a cleanup job now and then once a day; logs how many rows it removed. */
export function runDaily(label, job) {
  const run = () => job()
    .then((n) => n && console.log(`${label}: ${n}`))
    .catch((err) => console.error(`${label} failed:`, err));
  run();
  setInterval(run, DAY_MS).unref();
}
