// Scheduler: fires at fixed times in Europe/Berlin timezone
// Times: 07:00, 13:00, 17:30

const SCHEDULE_TIMES = [
  { hour: 7,  minute: 0  },
  { hour: 13, minute: 0  },
  { hour: 17, minute: 30 },
];

const TZ = "Europe/Berlin";

function nextRunMs(): number {
  const now = new Date();

  // Get current time in Berlin
  const berlinStr = now.toLocaleString("en-US", { timeZone: TZ, hour12: false,
    hour: "numeric", minute: "numeric" });
  const [hStr, mStr] = berlinStr.split(":");
  const currentMinutes = parseInt(hStr) * 60 + parseInt(mStr);

  // Find next scheduled slot today or tomorrow
  for (const slot of SCHEDULE_TIMES) {
    const slotMinutes = slot.hour * 60 + slot.minute;
    if (slotMinutes > currentMinutes + 1) {
      // This slot is still ahead today
      const target = new Date(now);
      // Set to Berlin time slot
      const berlinNow = new Date(now.toLocaleString("en-US", { timeZone: TZ }));
      const diffMs = now.getTime() - berlinNow.getTime();
      target.setTime(now.getTime() + (slotMinutes - currentMinutes) * 60_000);
      return target.getTime() - now.getTime();
    }
  }

  // All slots passed today — next is first slot tomorrow
  const first = SCHEDULE_TIMES[0];
  const minutesUntilMidnight = (24 * 60) - currentMinutes;
  const minutesToFirst = first.hour * 60 + first.minute;
  return (minutesUntilMidnight + minutesToFirst) * 60_000;
}

export function scheduleNext(fn: () => Promise<void>): void {
  const ms = nextRunMs();
  const nextTime = new Date(Date.now() + ms);
  const nextStr = nextTime.toLocaleString("de-DE", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
  process.stderr.write(`[monitor] Nächster Lauf: ${nextStr} Uhr (in ${Math.round(ms / 60_000)} Min.)\n`);

  setTimeout(async () => {
    await fn();
    scheduleNext(fn); // schedule next after run
  }, ms);
}
