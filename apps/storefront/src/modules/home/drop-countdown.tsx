"use client"

import { useEffect, useState } from "react"

type Props = { launchAt: string; serverNow: number }

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

/**
 * Counts down to the launch time using the server's clock (offset measured
 * at render), so a visitor's wrong device clock can't show the wrong time.
 */
export function DropCountdown({ launchAt, serverNow }: Props) {
  const target = new Date(launchAt).getTime()
  const [offset] = useState(() => serverNow - Date.now())
  const [remaining, setRemaining] = useState(() => target - serverNow)

  useEffect(() => {
    const tick = () => setRemaining(target - (Date.now() + offset))
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [target, offset])

  if (remaining <= 0) {
    return <p className="display text-6xl text-signal">Live now</p>
  }
  const { days, hours, minutes, seconds } = parts(remaining)
  const units = [
    { value: days, label: "Days" },
    { value: hours, label: "Hrs" },
    { value: minutes, label: "Min" },
    { value: seconds, label: "Sec" },
  ]
  return (
    <div role="timer" aria-label={`${days} days, ${hours} hours and ${minutes} minutes until launch`} className="flex gap-4 md:gap-8">
      {units.map((unit) => (
        <div key={unit.label} className="flex flex-col items-start" aria-hidden="true">
          <span className="display text-[56px] tabular-nums md:text-[96px]">{String(unit.value).padStart(2, "0")}</span>
          <span className="label text-stone-300">{unit.label}</span>
        </div>
      ))}
    </div>
  )
}
