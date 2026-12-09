import type { HttpTypes } from "@medusajs/types"
import Link from "next/link"
import type { ProductDetails } from "@/lib/data/products"

const FIT_LABELS = { slim: "Slim fit", regular: "Regular fit", relaxed: "Relaxed fit", oversized: "Oversized fit" } as const

function Panel({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group border-b border-stone-300" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden="true" className="text-xl group-open:hidden">
          +
        </span>
        <span aria-hidden="true" className="hidden text-xl group-open:inline">
          −
        </span>
      </summary>
      <div className="flex flex-col gap-3 pb-5 text-[15px]">{children}</div>
    </details>
  )
}

export function SizeChart({ chart }: { chart: NonNullable<ProductDetails["size_chart"]> }) {
  return (
    <div id="size-chart" className="flex flex-col gap-2">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <caption className="label mb-2 text-left text-stone-600">
            {chart.name} · {chart.unit}
          </caption>
          <thead>
            <tr className="border-b border-ink text-left">
              <th scope="col" className="py-2 pr-3">
                Size
              </th>
              {chart.table.columns.map((column) => (
                <th key={column} scope="col" className="px-3 py-2">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chart.table.rows.map((row) => (
              <tr key={row.size} className="border-b border-stone-300">
                <th scope="row" className="py-2 pr-3 text-left">
                  {row.size}
                </th>
                {row.values.map((value, index) => (
                  <td key={index} className="px-3 py-2">
                    {value ?? "–"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {chart.notes && <p className="text-sm text-stone-600">{chart.notes}</p>}
    </div>
  )
}

export function ProductInfo({ product, details }: { product: HttpTypes.StoreProduct; details: ProductDetails | null }) {
  const fabric = [details?.fabric_composition, details?.fabric_weight_gsm ? `${details.fabric_weight_gsm} gsm` : null].filter(Boolean).join(" · ")
  return (
    <div className="border-t border-stone-300">
      {product.description && (
        <Panel title="Description" open>
          <p className="whitespace-pre-line">{product.description}</p>
        </Panel>
      )}
      {(details?.fit || details?.size_chart || details?.model_measurements) && (
        <Panel title="Fit and sizing">
          {details?.fit && <p className="font-semibold">{FIT_LABELS[details.fit]}</p>}
          {details?.fit_notes && <p>{details.fit_notes}</p>}
          {details?.model_measurements && <p className="text-stone-600">{details.model_measurements}</p>}
          {details?.size_chart && <SizeChart chart={details.size_chart} />}
        </Panel>
      )}
      {(fabric || details?.care_instructions || details?.country_of_origin) && (
        <Panel title="Fabric and care">
          {fabric && <p>{fabric}</p>}
          {details?.care_instructions && <p className="whitespace-pre-line">{details.care_instructions}</p>}
          {details?.country_of_origin && <p className="text-stone-600">Made in {details.country_of_origin}</p>}
        </Panel>
      )}
      <Panel title="Delivery and returns">
        {/* Delivery times and rates come from the owner (discovery report section 14); Phase 5 shows them from the backend. */}
        <p>We deliver across Nepal. Delivery options and charges for your address are shown at checkout.</p>
        <p>
          Exchanges on unworn items. See the{" "}
          <Link href="/policies/returns" className="underline underline-offset-4">
            returns policy
          </Link>
          .
        </p>
      </Panel>
    </div>
  )
}
