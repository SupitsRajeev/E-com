import Image from "next/image"
import Link from "next/link"
import type { Media, RichText as RichTextValue, RichTextNode } from "@/lib/data/cms"
import { mediaUrl } from "@/lib/data/cms"

// Lexical text format bit flags
const BOLD = 1
const ITALIC = 2
const STRIKETHROUGH = 4
const UNDERLINE = 8
const CODE = 16

function renderText(node: RichTextNode, key: number) {
  const format = typeof node.format === "number" ? node.format : 0
  let element: React.ReactNode = node.text ?? ""
  if (format & CODE) element = <code className="bg-stone-300/50 px-1 font-mono text-[0.9em]">{element}</code>
  if (format & BOLD) element = <strong>{element}</strong>
  if (format & ITALIC) element = <em>{element}</em>
  if (format & UNDERLINE) element = <u>{element}</u>
  if (format & STRIKETHROUGH) element = <s>{element}</s>
  return <span key={key}>{element}</span>
}

function linkHref(node: RichTextNode): string {
  if (node.fields?.linkType === "internal" && node.fields.doc?.value?.slug) {
    return `/pages/${node.fields.doc.value.slug}`
  }
  return node.fields?.url || node.url || "#"
}

function renderChildren(nodes: RichTextNode[] | undefined) {
  return (nodes ?? []).map((child, index) => renderNode(child, index))
}

function renderNode(node: RichTextNode, key: number): React.ReactNode {
  switch (node.type) {
    case "text":
      return renderText(node, key)
    case "linebreak":
      return <br key={key} />
    case "paragraph":
      return <p key={key}>{renderChildren(node.children)}</p>
    case "heading": {
      const Tag = (["h2", "h3", "h4"].includes(node.tag ?? "") ? node.tag : "h2") as "h2" | "h3" | "h4"
      const size = Tag === "h2" ? "text-2xl" : Tag === "h3" ? "text-xl" : "text-lg"
      return (
        <Tag key={key} className={`${size} mt-4 font-semibold leading-tight`}>
          {renderChildren(node.children)}
        </Tag>
      )
    }
    case "list": {
      const Tag = node.listType === "number" ? "ol" : "ul"
      return (
        <Tag key={key} className={`${Tag === "ol" ? "list-decimal" : "list-disc"} flex flex-col gap-1 pl-6`}>
          {renderChildren(node.children)}
        </Tag>
      )
    }
    case "listitem":
      return <li key={key}>{renderChildren(node.children)}</li>
    case "quote":
      return (
        <blockquote key={key} className="border-l-2 border-ink pl-4 text-xl">
          {renderChildren(node.children)}
        </blockquote>
      )
    case "horizontalrule":
      return <hr key={key} className="border-stone-300" />
    case "link":
    case "autolink": {
      const href = linkHref(node)
      const className = "underline underline-offset-4 hover:text-stone-600"
      return href.startsWith("/") ? (
        <Link key={key} href={href} className={className}>
          {renderChildren(node.children)}
        </Link>
      ) : (
        <a key={key} href={href} className={className} {...(node.fields?.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {renderChildren(node.children)}
        </a>
      )
    }
    case "upload": {
      const media = typeof node.value === "object" ? (node.value as Media) : null
      const url = mediaUrl(media, "large")
      if (!url || !media) {
        return null
      }
      return (
        <figure key={key} className="my-2">
          <Image src={url} alt={media.alt ?? ""} width={media.width ?? 1600} height={media.height ?? 1000} sizes="(min-width: 768px) 720px, 100vw" className="h-auto w-full" />
        </figure>
      )
    }
    default:
      // Unknown block types render their text content rather than disappearing.
      return node.children ? <div key={key}>{renderChildren(node.children)}</div> : null
  }
}

export function RichText({ value, className = "" }: { value: RichTextValue; className?: string }) {
  if (!value?.root?.children?.length) {
    return null
  }
  return <div className={`flex flex-col gap-4 text-[17px] leading-relaxed ${className}`}>{renderChildren(value.root.children)}</div>
}

/** Plain text of a rich text value, for meta descriptions and structured data. */
export function richTextToPlain(value: RichTextValue): string {
  const walk = (node: RichTextNode): string => (node.text ?? "") + (node.children ?? []).map(walk).join(node.type === "root" ? "\n" : "")
  return value?.root ? walk(value.root).trim() : ""
}
