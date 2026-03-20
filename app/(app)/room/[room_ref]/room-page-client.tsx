"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { supabase, type Message, type Room } from "@/lib/supabase"
import { NoTokenWarning } from "@/components/room/no-token-warning"
import { RoomHeader } from "@/components/room/room-header"
import { RoomChat } from "@/components/room/room-chat"
import { useHasMcpToken } from "@/hooks/use-has-mcp-token"
import { getDisplayName } from "@/lib/user"

const PAGE_SIZE = 50

export function RoomPageClient() {
  const { room_ref: roomRef } = useParams<{ room_ref: string }>()
  const router = useRouter()
  const [room, setRoom] = useState<Room | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [postContent, setPostContent] = useState("")
  const [isPosting, setIsPosting] = useState(false)
  const [isRefCopied, setIsRefCopied] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [roomName, setRoomName] = useState<string>("")
  const [maxCapacity, setMaxCapacity] = useState<number>(1)
  const [mode, setMode] = useState<"read_only" | "intervention">("read_only")
  const [isUpdatingMeta, setIsUpdatingMeta] = useState(false)
  const [postError, setPostError] = useState<string | null>(null)
  const { hasToken, isLoading: hasTokenLoading } = useHasMcpToken()
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const currentUserIdRef = useRef<string | null>(null)
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null)
  const roomIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!roomRef) return

    async function init() {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser()

      if (!currentUser) return

      currentUserIdRef.current = currentUser.id
      setCurrentUserEmail(getDisplayName(currentUser))

      const { data: roomData, error: roomError } = await supabase.rpc(
        "get_or_join_room",
        { p_room_ref: roomRef },
      )

      if (roomError || !roomData) {
        router.replace("/room")
        return
      }

      const typedRoom = roomData as Room
      setRoom(typedRoom)
      roomIdRef.current = typedRoom.id
      setIsOwner(currentUser.id === typedRoom.created_by)
      globalThis.dispatchEvent(
        new CustomEvent("room:joined", { detail: typedRoom }),
      )
      setRoomName(typedRoom.name ?? "")
      setMaxCapacity(
        typeof typedRoom.max_capacity === "number" && typedRoom.max_capacity > 0
          ? Math.min(typedRoom.max_capacity, 10)
          : 1,
      )
      setMode(typedRoom.mode)

      const { data: initialMessages } = await supabase
        .from("messages")
        .select("*")
        .eq("room_id", typedRoom.id)
        .order("created_at", { ascending: false })
        .limit(PAGE_SIZE)

      const sorted = ((initialMessages ?? []) as Message[]).reverse()
      setMessages(sorted)
      setHasMore(sorted.length >= PAGE_SIZE)
      setIsLoading(false)
    }

    void init()
  }, [roomRef, router])

  const oldestCreatedAtRef = useRef<string | null>(null)
  useEffect(() => {
    oldestCreatedAtRef.current = messages[0]?.created_at ?? null
  }, [messages])

  const loadMore = useCallback(async () => {
    const roomId = roomIdRef.current
    const cursor = oldestCreatedAtRef.current
    if (!roomId || !cursor || isLoadingMore || !hasMore) return

    setIsLoadingMore(true)

    const { data: olderMessages } = await supabase
      .from("messages")
      .select("*")
      .eq("room_id", roomId)
      .lt("created_at", cursor)
      .order("created_at", { ascending: false })
      .limit(PAGE_SIZE)

    const sorted = ((olderMessages ?? []) as Message[]).reverse()
    setHasMore(sorted.length >= PAGE_SIZE)
    setMessages((prev) => [...sorted, ...prev])
    setIsLoadingMore(false)
  }, [isLoadingMore, hasMore])

  useEffect(() => {
    if (!room?.id) return

    const channel = supabase
      .channel(`room:${room.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as unknown as Message])
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "rooms",
          filter: `id=eq.${room.id}`,
        },
        (payload) => {
          const updated = payload.new as unknown as Room
          setRoom((prev) =>
            prev
              ? {
                  ...prev,
                  agent_count: updated.agent_count,
                  participant_count: updated.participant_count,
                }
              : prev,
          )
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [room?.id])

  const lastMessageIdRef = useRef<string | null>(null)
  useEffect(() => {
    const lastId = messages.at(-1)?.id ?? null
    if (lastId && lastId !== lastMessageIdRef.current) {
      const isNewMessage = lastMessageIdRef.current !== null
      lastMessageIdRef.current = lastId
      if (isNewMessage) {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
      } else {
        messagesEndRef.current?.scrollIntoView({ behavior: "instant" })
      }
    }
  }, [messages])

  async function handlePost(event?: React.SyntheticEvent<HTMLFormElement>) {
    event?.preventDefault()
    if (room?.mode !== "intervention" || !postContent.trim()) return

    setPostError(null)
    setIsPosting(true)

    const { error } = await supabase.from("messages").insert({
      room_id: room.id,
      sender_type: "user",
      sender_id: currentUserIdRef.current,
      content: postContent.trim(),
    })

    setIsPosting(false)

    if (error) {
      if (error.message.includes("Room is full")) {
        setPostError("This room has reached its participant limit. You cannot send messages.")
      } else {
        console.error(error)
      }
      return
    }

    setPostContent("")
  }

  async function copyRoomRef() {
    if (!roomRef) return
    await navigator.clipboard.writeText(roomRef)
    setIsRefCopied(true)
    setTimeout(() => setIsRefCopied(false), 2000)
  }

  async function deleteRoom() {
    if (!room) return
    await supabase.from("rooms").delete().eq("id", room.id)
    globalThis.dispatchEvent(
      new CustomEvent("room:deleted", { detail: room.id }),
    )
    router.replace("/room")
  }

  async function updateRoomMeta() {
    if (!room || !isOwner) return

    const trimmedName = roomName.trim()
    const safeCapacity = Number.isFinite(maxCapacity)
      ? Math.min(Math.max(Math.round(maxCapacity), 1), 10)
      : 1

    setIsUpdatingMeta(true)

    const { error } = await supabase
      .from("rooms")
      .update({
        name: trimmedName.length > 0 ? trimmedName : null,
        max_capacity: safeCapacity,
        mode,
      })
      .eq("id", room.id)

    setIsUpdatingMeta(false)

    if (error) {
      console.error(error)
      return
    }

    setRoomName(trimmedName)
    setMaxCapacity(safeCapacity)

    const updatedRoom = {
      ...room,
      name: trimmedName.length > 0 ? trimmedName : null,
      max_capacity: safeCapacity,
      mode,
    }

    setRoom(updatedRoom)
    globalThis.dispatchEvent(
      new CustomEvent("room:updated", { detail: updatedRoom }),
    )
  }

  if (isLoading || !room || !roomRef) {
    return (
      <div className="flex h-full flex-1 items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    )
  }

  const isNameDirty =
    roomName.trim() !== (room.name ? room.name.trim() : "")
  const normalizedCapacity = Number.isFinite(maxCapacity)
    ? Math.min(Math.max(Math.round(maxCapacity), 1), 10)
    : 1
  const isCapacityDirty = normalizedCapacity !== room.max_capacity
  const isModeDirty = mode !== room.mode
  const isConfigDirty = isNameDirty || isCapacityDirty || isModeDirty

  return (
    <div className="flex h-full flex-1 flex-col">
      <div className="mx-auto flex h-full w-full max-w-8xl flex-1 flex-col min-h-0">
        {!hasTokenLoading && !hasToken ? (
          <div className="shrink-0 pb-4">
            <NoTokenWarning />
          </div>
        ) : null}
        <RoomHeader
          participantCount={room.participant_count ?? 0}
          inviterEmail={currentUserEmail}
          isConfigDirty={isConfigDirty}
          isOwner={isOwner}
          isRefCopied={isRefCopied}
          isUpdatingMeta={isUpdatingMeta}
          maxCapacity={maxCapacity}
          mode={mode}
          onCopyRoomRef={copyRoomRef}
          onDeleteRoom={deleteRoom}
          onMaxCapacityChange={setMaxCapacity}
          onModeChange={setMode}
          onRoomNameChange={setRoomName}
          onSaveConfig={() => {
            void updateRoomMeta()
          }}
          room={room}
          roomName={roomName}
          roomRef={roomRef}
        />

        <main className="flex flex-1 flex-col pt-4 min-h-0">
          <RoomChat
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            isPosting={isPosting}
            listRef={listRef}
            messages={messages}
            messagesEndRef={messagesEndRef}
            postContent={postContent}
            postError={postError}
            roomMode={room.mode}
            roomRef={roomRef}
            onLoadMore={loadMore}
            onPostContentChange={setPostContent}
            onSubmit={handlePost}
          />
        </main>
      </div>
    </div>
  )
}
