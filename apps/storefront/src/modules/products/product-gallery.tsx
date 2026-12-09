"use client"

import Image from "next/image"
import { useState } from "react"

type GalleryImage = { id: string; url: string }

/** Desktop: thumbnails + main image. Mobile: swipeable row with a counter. */
export function ProductGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [active, setActive] = useState(0)
  const [visible, setVisible] = useState(0)

  if (images.length === 0) {
    return (
      <div className="label flex aspect-[4/5] items-center justify-center bg-stone-300 text-stone-600">No image yet</div>
    )
  }

  const current = images[Math.min(active, images.length - 1)]

  return (
    <section aria-label="Product images">
      <div className="relative md:hidden">
        <ul
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
          onScroll={(event) => {
            const element = event.currentTarget
            setVisible(Math.round(element.scrollLeft / element.clientWidth))
          }}
        >
          {images.map((image, index) => (
            <li key={image.id} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-stone-300">
              <Image
                src={image.url}
                alt={`${title}, image ${index + 1} of ${images.length}`}
                fill
                sizes="100vw"
                preload={index === 0}
                className="object-cover"
              />
            </li>
          ))}
        </ul>
        {images.length > 1 && (
          <span className="label absolute bottom-3 right-3 bg-bone px-2 py-1" aria-hidden="true">
            {visible + 1} / {images.length}
          </span>
        )}
      </div>

      <div className="hidden gap-4 md:grid md:grid-cols-[72px_1fr]">
        <ul className="flex flex-col gap-3">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={index === active}
                className={`relative block aspect-[4/5] w-full bg-stone-300 ${index === active ? "outline outline-2 outline-offset-2 outline-ink" : ""}`}
              >
                <Image src={image.url} alt="" fill sizes="72px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
        <div className="relative aspect-[4/5] bg-stone-300">
          <Image src={current.url} alt={`${title}, image ${active + 1} of ${images.length}`} fill sizes="(min-width: 1024px) 55vw, 90vw" preload className="object-cover" />
        </div>
      </div>
    </section>
  )
}
