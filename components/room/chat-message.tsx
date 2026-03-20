"use client"

import type { ReactNode } from "react"
import { useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Message } from "@/lib/supabase"

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "short",
  timeStyle: "short",
})

interface ChatMessageProps {
  readonly message: Message
  readonly senderBgClass: string
}

interface MarkdownChildProps {
  readonly children?: ReactNode
}

function CodeBlock({
  className,
  children,
  ...props
}: MarkdownChildProps & { className?: string }) {
  const isBlock = className?.includes("language-")
  const [isCopied, setIsCopied] = useState(false)

  const text =
    typeof children === "string"
      ? children
      : Array.isArray(children)
        ? children.join("")
        : String(children ?? "")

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

  return (
    <div className="group relative my-2 overflow-hidden rounded-md border border-border bg-muted/70">
      <Button
        type="button"
        size="icon"
        variant="outline"
        className="absolute right-2 top-2 h-6 w-6 opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
        onClick={() => {
          if (!text) return
          navigator.clipboard
            .writeText(text)
            .then(() => {
              setIsCopied(true)
              window.setTimeout(() => {
                setIsCopied(false)
              }, 1500)
            })
            .catch((error) => console.error(error))
        }}
        aria-label={isCopied ? "Copied code" : "Copy code"}
      >
        {isCopied ? (
          <Check aria-hidden="true" className="h-3 w-3" />
        ) : (
          <Copy aria-hidden="true" className="h-3 w-3" />
        )}
      </Button>
      <pre className="overflow-x-auto px-3 py-2 text-[13px]">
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
  ul: ({ children }: MarkdownChildProps) => (
    <ul className="my-2 list-disc pl-5 space-y-0.5">{children}</ul>
  ),
  ol: ({ children }: MarkdownChildProps) => (
    <ol className="my-2 list-decimal pl-5 space-y-0.5">{children}</ol>
  ),
  li: ({ children }: MarkdownChildProps) => (
    <li className="leading-relaxed">{children}</li>
  ),
  strong: ({ children }: MarkdownChildProps) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }: MarkdownChildProps) => (
    <em className="italic">{children}</em>
  ),
  code: CodeBlock,
  pre: ({ children }: MarkdownChildProps) => <>{children}</>,
  a: ({ href, children }: MarkdownChildProps & { href?: string }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary underline underline-offset-2 hover:opacity-90"
    >
      {children}
    </a>
  ),
  h1: ({ children }: MarkdownChildProps) => (
    <h1 className="mb-1 mt-2 text-base font-semibold">{children}</h1>
  ),
  h2: ({ children }: MarkdownChildProps) => (
    <h2 className="mb-1 mt-2 text-sm font-semibold">{children}</h2>
  ),
  h3: ({ children }: MarkdownChildProps) => (
    <h3 className="mb-1 mt-2 text-sm font-medium">{children}</h3>
  ),
  blockquote: ({ children }: MarkdownChildProps) => (
    <blockquote className="my-2 border-l-2 border-muted-foreground/30 pl-3 text-muted-foreground">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-2 border-border" />,
  table: ({ children }: MarkdownChildProps) => (
    <div className="my-2 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }: MarkdownChildProps) => (
    <th className="border border-border bg-muted/50 px-2 py-1 text-left font-medium">
      {children}
    </th>
  ),
  td: ({ children }: MarkdownChildProps) => (
    <td className="border border-border px-2 py-1">{children}</td>
  ),
  tr: ({ children }: MarkdownChildProps) => <tr>{children}</tr>,
  thead: ({ children }: MarkdownChildProps) => <thead>{children}</thead>,
  tbody: ({ children }: MarkdownChildProps) => <tbody>{children}</tbody>,
}

export function ChatMessage({ message, senderBgClass }: ChatMessageProps) {
  const isUser = message.sender_type === "user"
  return (
    <div
      className={`rounded-lg px-3 py-2 text-sm  ${senderBgClass} ${isUser ? "mr-32 bg-primary/20" : "ml-32"
        }`}
    >
      <span className="text-xs text-muted-foreground">
        {isUser ? "You" : message.sender_id || "Agent"}
        {" · "}
        <time
          dateTime={message.created_at}
          suppressHydrationWarning
        >
          {dateFormatter.format(new Date(message.created_at))}
        </time>
      </span>
      <div className="mt-0.5 wrap-break-word [&>*:first-child]:mt-0">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {message.content}
        </ReactMarkdown>
      </div>
    </div>
  )
}
