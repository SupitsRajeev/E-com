import { formatPrice } from "@/lib/util/money"

const THRESHOLD = Number(process.env.NEXT_PUBLIC_FREE_DELIVERY_THRESHOLD || 0)

/** "Rs 1,200 away from free Valley delivery" with a progress bar. */
export function FreeDeliveryProgress({ subtotal, currencyCode }: { subtotal: number; currencyCode: string }) {
  if (!THRESHOLD) {
    return null
  }
  const remaining = Math.max(0, THRESHOLD - subtotal)
  const progress = Math.min(100, Math.round((subtotal / THRESHOLD) * 100))
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm">
        {remaining > 0 ? (
          <>
            <strong>{formatPrice(remaining, currencyCode)}</strong> away from free Kathmandu Valley delivery
          </>
        ) : (
          <strong>Free Kathmandu Valley delivery unlocked</strong>
        )}
      </p>
      <div className="h-1 w-full bg-stone-300" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Progress to free delivery">
        <div className="h-full origin-left bg-ink transition-transform duration-[var(--dur-ui)]" style={{ transform: `scaleX(${progress / 100})` }} />
      </div>
    </div>
  )
}
