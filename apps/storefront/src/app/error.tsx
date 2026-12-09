"use client"

import Link from "next/link"

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-x flex flex-col items-start gap-6 py-20">
      <p className="label text-stone-600">Something went wrong</p>
      <h1 className="display text-[64px] md:text-[120px]">Signal lost</h1>
      <p className="max-w-xl text-lg">We couldn&apos;t load this page. Your bag is safe. Try again in a moment.</p>
      <div className="flex gap-3">
        <button type="button" className="btn btn-primary" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn btn-outline">
          Home
        </Link>
      </div>
    </div>
  )
}
