"use client"

import { type RefObject, useEffect, useMemo, useRef, useState } from "react"

import type { Message } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Check, Copy, Loader2, MessageSquare } from "lucide-react"
import { ChatMessage } from "./chat-message"

interface RoomChatProps {
  readonly roomRef: string
  readonly roomMode: "read_only" | "intervention"
  readonly messages: Message[]
  readonly isPosting: boolean
  readonly isLoadingMore: boolean
  readonly hasMore: boolean
  readonly postContent: string
  readonly postError?: string | null
  readonly listRef: RefObject<HTMLDivElement | null>
  readonly messagesEndRef: RefObject<HTMLDivElement | null>
  readonly onPostContentChange: (value: string) => void
  readonly onSubmit: (event?: React.SyntheticEvent<HTMLFormElement>) => void
  readonly onLoadMore: () => void
}

export function RoomChat(props: RoomChatProps) {
  const {
    roomRef,
    roomMode,
    messages,
    isPosting,
    isLoadingMore,
    hasMore,
    postContent,
    listRef,
    messagesEndRef,
    onPostContentChange,
    onSubmit,
    onLoadMore,
    postError,
  } = props

  const [isRoomIdCopied, setIsRoomIdCopied] = useState(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const prevScrollHeightRef = useRef<number>(0)
  const isRestoringScrollRef = useRef(false)

  const mcpRoomInstruction = `Use A9T MCP server to join this room id: ${roomRef}`

  const MEMBER_BG_COLORS = [
    "bg-blue-500/10",
    "bg-emerald-500/10",
    "bg-amber-500/10",
    "bg-rose-500/10",
    "bg-violet-500/10",
    "bg-cyan-500/10",
    "bg-orange-500/10",
    "bg-pink-500/10",
  ] as const

  const senderIdToColorIndex = useMemo(() => {
    const seen = new Set<string>()
    const order: string[] = []
    for (const m of messages) {
      const id = m.sender_id ?? "__null__"
      if (!seen.has(id)) {
        seen.add(id)
        order.push(id)
      }
    }
    const map = new Map<string, number>()
    order.forEach((id, index) => map.set(id, index))
    return map
  }, [messages])

  function getSenderBgClass(senderId: string | null): string {
    const id = senderId ?? "__null__"
    const index = senderIdToColorIndex.get(id) ?? 0
    return MEMBER_BG_COLORS[index % MEMBER_BG_COLORS.length]
  }

  useEffect(() => {
    const sentinel = sentinelRef.current
    const container = listRef.current
    if (!sentinel || !container || !hasMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isRestoringScrollRef.current) {
          prevScrollHeightRef.current = container.scrollHeight
          isRestoringScrollRef.current = true
          onLoadMore()
        }
      },
      { root: container, threshold: 0 },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, onLoadMore, listRef])

  useEffect(() => {
    const container = listRef.current
    if (!container || !isRestoringScrollRef.current || isLoadingMore) return

    const newScrollHeight = container.scrollHeight
    const delta = newScrollHeight - prevScrollHeightRef.current
    container.scrollTop += delta
    isRestoringScrollRef.current = false
  }, [messages, isLoadingMore, listRef])

  return (
    <Card className="flex min-h-0 flex-1 flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageSquare aria-hidden="true" className="h-4 w-4" />
          A9T
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col pt-0">
        <div
          ref={listRef}
          className="flex-1 min-h-0 space-y-3 overflow-y-auto overscroll-contain pr-2"
          role="log"
          aria-live="polite"
        >
          {hasMore && (
            <div ref={sentinelRef} className="flex justify-center py-2">
              {isLoadingMore && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </div>
          )}
          <div className="rounded-lg border border-border bg-muted px-3 py-2 text-sm">
            <p className="font-medium">
              To use the A9T MCP in this room, tell your agent:
            </p>
            <div className="mt-2 flex items-start gap-2">
              <pre className="flex-1 overflow-x-auto rounded bg-background px-3 py-2 font-mono text-[11px] leading-relaxed">
                {mcpRoomInstruction}
              </pre>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="mt-1 h-7 w-7 shrink-0"
                aria-label={isRoomIdCopied ? "Copied" : "Copy room id"}
                onClick={() => {
                  navigator.clipboard
                    .writeText(mcpRoomInstruction)
                    .then(() => {
                      setIsRoomIdCopied(true)
                      globalThis.setTimeout(() => setIsRoomIdCopied(false), 1500)
                    })
                    .catch((error) => console.error(error))
                }}
              >
                {isRoomIdCopied ? (
                  <Check aria-hidden="true" className="h-3 w-3" />
                ) : (
                  <Copy aria-hidden="true" className="h-3 w-3" />
                )}
              </Button>
            </div>
          </div>
          {messages.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">
              No messages yet. Make sure you have configured the A9T MCP in your
              agent settings, then ask it to use this room.
            </p>
          ) : (
            messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                senderBgClass={getSenderBgClass(message.sender_id)}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {postError ? (
          <p className="mt-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {postError}
          </p>
        ) : null}

        {roomMode === "intervention" ? (
          <form
            className="mt-4 flex gap-2"
            onSubmit={(event) => {
              onSubmit(event)
            }}
          >
            <Textarea
              className="resize-none"
              name="message"
              onChange={(event) => onPostContentChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault()
                  onSubmit()
                }
              }}
              placeholder="Type a message…"
              rows={2}
              value={postContent}
              aria-label="Message"
            />
            <Button
              disabled={isPosting || !postContent.trim()}
              type="submit"
            >
              Send
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  )
}

