"use client"

import type { ReactNode } from "react"
import { useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import { Check, Copy } from "lucide-react"

interface CodeBlockProps {
  readonly children: string
  readonly language?: string
}

interface MarkdownChildProps {
  readonly children?: ReactNode
}

function MarkdownCodeBlock({
  className,
  children,
  ...props
}: MarkdownChildProps & { className?: string }) {
  const isBlock = className?.includes("language-")
  const [isCopied, setIsCopied] = useState(false)

  let text = ""
  if (typeof children === "string") text = children
  else if (Array.isArray(children)) text = children.join("")
  else if (typeof children === "number") text = String(children)

  if (!isBlock) {
    return (
      <code
        className="rounded bg-muted px-1.5 py-0.5 font-mono text-[13px]"
        {...props}
      >
        {children}
      </code>
    )
  }

  if (!text) return null

  return (
    <div className="group relative my-2 overflow-hidden rounded-md border border-border bg-muted/70">
      <button
        type="button"
        className="absolute right-2 top-2 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
        aria-label={isCopied ? "Copied code" : "Copy code"}
        onClick={() => {
          navigator.clipboard
            .writeText(text)
            .then(() => {
              setIsCopied(true)
              globalThis.setTimeout(() => {
                setIsCopied(false)
              }, 1500)
            })
            .catch((error) => console.error(error))
        }}
      >
        {isCopied ? (
          <Check aria-hidden="true" className="h-3.5 w-3.5" />
        ) : (
          <Copy aria-hidden="true" className="h-3.5 w-3.5" />
        )}
      </button>

      <pre className="overflow-x-auto text-[13px]">
        <code className={className} {...props}>
          {children}
        </code>
      </pre>
    </div>
  )
}

const markdownComponents = {
  p: ({ children }: MarkdownChildProps) => (
    <p className="mb-2 last:mb-0">{children}</p>
  ),
  code: MarkdownCodeBlock,
  pre: ({ children }: MarkdownChildProps) => <>{children}</>,
}

export function CodeBlock({ children, language }: CodeBlockProps) {
  const lang = language?.trim() ? language.trim() : "text"
  const markdown = `\`\`\`${lang}\n${children}\n\`\`\``

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight]}
      components={markdownComponents}
    >
      {markdown}
    </ReactMarkdown>
  )
}


