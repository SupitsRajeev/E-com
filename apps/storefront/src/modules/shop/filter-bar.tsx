"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, useTransition } from "react"
import { PRICE_BANDS, SORTS } from "@/lib/util/listing"

type Facets = { sizes: string[]; colours: string[] }

function useListingUrl() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [pending, startTransition] = useTransition()

  const push = (next: URLSearchParams) => {
    next.delete("page")
    const query = next.toString()
    startTransition(() => router.push(query ? `${pathname}?${query}` : pathname, { scroll: false }))
  }
  return { params, push, pending }
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-10 border px-3 text-sm font-semibold ${selected ? "border-ink bg-ink text-bone" : "border-ink hover:bg-paper"}`}
    >
      {children}
    </button>
  )
}

function FilterGroups({ facets, draft, setDraft }: { facets: Facets; draft: URLSearchParams; setDraft: (next: URLSearchParams) => void }) {
  const toggle = (key: string, value: string) => {
    const next = new URLSearchParams(draft)
    const current = (next.get(key) ?? "").split(",").filter(Boolean)
    const updated = current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    if (updated.length) {
      next.set(key, updated.join(","))
    } else {
      next.delete(key)
    }
    setDraft(next)
  }
  const setSingle = (key: string, value: string) => {
    const next = new URLSearchParams(draft)
    if (next.get(key) === value) {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setDraft(next)
  }
  const has = (key: string, value: string) => (draft.get(key) ?? "").split(",").includes(value)

  return (
    <div className="flex flex-col gap-6">
      {facets.sizes.length > 0 && (
        <fieldset>
          <legend className="label mb-3">Size</legend>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((size) => (
              <Chip key={size} selected={has("size", size)} onClick={() => toggle("size", size)}>
                {size}
              </Chip>
            ))}
          </div>
        </fieldset>
      )}
      {facets.colours.length > 0 && (
        <fieldset>
          <legend className="label mb-3">Colour</legend>
          <div className="flex flex-wrap gap-2">
            {facets.colours.map((colour) => (
              <Chip key={colour} selected={has("colour", colour)} onClick={() => toggle("colour", colour)}>
                {colour}
              </Chip>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="label mb-3">Price</legend>
        <div className="flex flex-wrap gap-2">
          {PRICE_BANDS.map((band) => (
            <Chip key={band.value} selected={draft.get("price") === band.value} onClick={() => setSingle("price", band.value)}>
              {band.label}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label mb-3">Availability</legend>
        <Chip selected={draft.get("availability") === "in-stock"} onClick={() => setSingle("availability", "in-stock")}>
          In stock only
        </Chip>
      </fieldset>
    </div>
  )
}

export function FilterBar({ facets, total }: { facets: Facets; total: number }) {
  const { params, push, pending } = useListingUrl()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [draft, setDraft] = useState(() => new URLSearchParams(params))
  const activeCount = ["size", "colour", "price", "availability"].reduce(
    (count, key) => count + (params.get(key) ? params.get(key)!.split(",").length : 0),
    0
  )

  useEffect(() => {
    if (!sheetOpen) {
      return
    }
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setSheetOpen(false)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [sheetOpen])

  const openSheet = () => {
    setDraft(new URLSearchParams(params))
    setSheetOpen(true)
  }

  return (
    <div className={`flex flex-col gap-4 ${pending ? "opacity-70" : ""}`} aria-busy={pending}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-ink py-3">
        <button type="button" className="label flex items-center gap-2" onClick={openSheet} aria-expanded={sheetOpen} aria-controls="filter-sheet">
          Filter{activeCount > 0 && ` (${activeCount})`}
        </button>
        <span className="label text-stone-600" aria-live="polite">
          {total} {total === 1 ? "piece" : "pieces"}
        </span>
        <label className="label flex items-center gap-2">
          Sort
          <select
            className="border border-ink bg-bone px-2 py-1 font-sans text-sm normal-case tracking-normal"
            value={params.get("sort") ?? "newest"}
            onChange={(event) => {
              const next = new URLSearchParams(params)
              if (event.target.value === "newest") {
                next.delete("sort")
              } else {
                next.set("sort", event.target.value)
              }
              push(next)
            }}
          >
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {sheetOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Filters" id="filter-sheet">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setSheetOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col bg-paper md:inset-y-0 md:left-0 md:right-auto md:max-h-none md:w-[420px]">
            <div className="flex items-center justify-between border-b border-ink px-5 py-4">
              <h2 className="label">Filters</h2>
              <button type="button" className="label" onClick={() => setSheetOpen(false)} autoFocus>
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">
              <FilterGroups facets={facets} draft={draft} setDraft={setDraft} />
            </div>
            <div className="flex gap-3 border-t border-ink p-5">
              <button
                type="button"
                className="btn btn-outline flex-1"
                onClick={() => {
                  const next = new URLSearchParams(draft)
                  ;["size", "colour", "price", "availability"].forEach((key) => next.delete(key))
                  setDraft(next)
                }}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn btn-primary flex-1"
                onClick={() => {
                  push(draft)
                  setSheetOpen(false)
                }}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
