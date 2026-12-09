"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

type Message = { text: string; href?: string | null }

/** Rotates CMS messages every 5 s; pauses on hover and for reduced motion. */
export function AnnouncementBarView({ messages }: { messages: Message[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (messages.length < 2 || paused) {
      return
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      return
    }
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % messages.length), 5000)
    return () => window.clearInterval(timer)
  }, [messages.length, paused])

  const message = messages[index]
  if (!message) {
    return null
  }
  return (
    <div
      className="label flex min-h-9 items-center justify-center bg-ink px-4 py-2 text-center text-bone"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-live="polite"
    >
      {message.href ? (
        <Link href={message.href} className="underline-offset-4 hover:underline">
          {message.text}
        </Link>
      ) : (
        <span>{message.text}</span>
      )}
    </div>
  )
}
