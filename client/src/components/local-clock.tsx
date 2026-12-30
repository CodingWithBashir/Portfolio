"use client";

import { useEffect, useState } from "react";

/** Shows the current time in Kigali. Renders nothing until mounted to avoid hydration drift. */
export function LocalClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Kigali",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <time suppressHydrationWarning className="font-mono text-3xl font-semibold tabular-nums" dateTime={time ?? undefined}>
      {time ?? "--:--"}
    </time>
  );
}
