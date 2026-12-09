import Link from "next/link"

export default function NotFound() {
  return (
    <div className="page-x flex flex-col items-start gap-6 py-20">
      <p className="label text-stone-600">Error 404</p>
      <h1 className="display text-[72px] md:text-[160px]">Lost the trail</h1>
      <p className="max-w-xl text-lg">This page moved, sold out, or never existed. Search the shop or start with what&apos;s new.</p>
      <form action="/search" role="search" className="flex w-full max-w-xl">
        <label htmlFor="nf-q" className="sr-only">
          Search products
        </label>
        <input id="nf-q" name="q" type="search" placeholder="Search" className="input flex-1" />
        <button type="submit" className="btn btn-primary min-h-[52px]">
          Search
        </button>
      </form>
      <Link href="/shop" className="text-link">
        New arrivals →
      </Link>
    </div>
  )
}
