"use client"

import { useState } from "react"
import type { Room } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Check, Copy, Link2, Trash2, Users } from "lucide-react"

interface RoomHeaderProps {
  readonly room: Room
  readonly roomRef: string
  readonly isOwner: boolean
  readonly roomName: string
  readonly maxCapacity: number
  readonly participantCount: number
  readonly mode: "read_only" | "intervention"
  readonly isConfigDirty: boolean
  readonly isUpdatingMeta: boolean
  readonly isRefCopied: boolean
  readonly inviterEmail?: string | null
  readonly onCopyRoomRef: () => void
  readonly onDeleteRoom: () => void
  readonly onRoomNameChange: (value: string) => void
  readonly onMaxCapacityChange: (value: number) => void
  readonly onModeChange: (value: "read_only" | "intervention") => void
  readonly onSaveConfig: () => void
}

export function RoomHeader(props: RoomHeaderProps) {
  const {
    room,
    roomRef,
    isOwner,
    roomName,
    maxCapacity,
    participantCount,
    mode,
    isConfigDirty,
    isUpdatingMeta,
    isRefCopied,
    inviterEmail,
    onCopyRoomRef,
    onDeleteRoom,
    onRoomNameChange,
    onMaxCapacityChange,
    onModeChange,
    onSaveConfig,
  } = props

  const [isLinkCopied, setIsLinkCopied] = useState(false)

  function buildShareUrl() {
    const base = `${globalThis.location.origin}/room/${roomRef}`
    const params = new URLSearchParams()
    if (inviterEmail) params.set("from", inviterEmail)
    const displayName = room.name?.trim()
    if (displayName) params.set("room", displayName)
    const qs = params.toString()
    return qs ? `${base}?${qs}` : base
  }

  async function shareRoomLink() {
    const url = buildShareUrl()

    if (navigator.share) {
      try {
        await navigator.share({ title: room.name ?? "A9T Room", url })
        return
      } catch {
        // user cancelled or share API failed — fall through to clipboard
      }
    }

    await navigator.clipboard.writeText(url)
    setIsLinkCopied(true)
    setTimeout(() => setIsLinkCopied(false), 2000)
  }

  return (
    <header className="flex flex-col gap-2 rounded-xl border-b bg-card px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <p className="truncate text-xs text-muted-foreground">
            Room ID{" "}
            <span className="font-mono">
              {room.room_ref.slice(0, 8)}…
            </span>
          </p>
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            <Users aria-hidden="true" className="h-3 w-3" />
            {participantCount}/{maxCapacity}
            <span className="sr-only">
              {participantCount} of {maxCapacity} participant slots used
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => { void shareRoomLink() }}
            size="sm"
            variant="outline"
            aria-label={isLinkCopied ? "Invite link copied" : "Share invite link"}
          >
            {isLinkCopied ? (
              <Check aria-hidden="true" className="mr-1 h-4 w-4" />
            ) : (
              <Link2 aria-hidden="true" className="mr-1 h-4 w-4" />
            )}
            {isLinkCopied ? "Link Copied!" : "Invite"}
          </Button>
          <Button
            onClick={onCopyRoomRef}
            size="sm"
            variant="outline"
            aria-label={isRefCopied ? "Copied Room ID" : "Copy Room ID"}
          >
            {isRefCopied ? (
              <Check aria-hidden="true" className="mr-1 h-4 w-4" />
            ) : (
              <Copy aria-hidden="true" className="mr-1 h-4 w-4" />
            )}
            {isRefCopied ? "Copied!" : "Copy Room ID"}
          </Button>
          {isOwner ? (
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  variant="destructive"
                  aria-label="Delete room"
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete room?</DialogTitle>
                  <DialogDescription>
                    This will permanently delete this room and all of its
                    messages. This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={onDeleteRoom}
                    >
                      Delete room
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ) : null}
        </div>
      </div>

      {isOwner ? (
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs text-muted-foreground" htmlFor="room-name">
            Room name
          </label>
          <input
            id="room-name"
            name="room-name"
            className="h-8 min-w-[60px] flex-1 rounded-md border border-input bg-background px-2 text-xs"
            maxLength={80}
            placeholder="Optional name, e.g. Deployment room"
            value={roomName}
            onChange={(event) => onRoomNameChange(event.target.value)}
          />
          <label
            className="ml-2 text-xs text-muted-foreground"
            htmlFor="room-capacity"
          >
            Max participants
          </label>
          <input
            id="room-capacity"
            name="room-capacity"
            type="number"
            min={1}
            max={10}
            className="h-8 w-16 rounded-md border border-input bg-background px-2 text-xs"
            value={maxCapacity}
            onChange={(event) => {
              const value = Number(event.target.value)
              onMaxCapacityChange(Number.isNaN(value) ? 1 : value)
            }}
            aria-describedby="room-capacity-help"
          />
          <span
            id="room-capacity-help"
            className="text-[11px] text-muted-foreground"
          >
            1–10
          </span>
          <label htmlFor="room-mode" className="sr-only">
            Room mode
          </label>
          <Select
            value={mode}
            onValueChange={(value) =>
              onModeChange(value as "read_only" | "intervention")
            }
          >
            <SelectTrigger
              id="room-mode"
              className="h-8 w-[160px] bg-background px-3 text-xs"
              aria-label="Room mode"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="read_only">Read Only</SelectItem>
              <SelectItem value="intervention">Intervention</SelectItem>
            </SelectContent>
          </Select>
          <Button
            size="sm"
            variant={isConfigDirty ? "default" : "outline"}
            disabled={isUpdatingMeta || !isConfigDirty}
            onClick={onSaveConfig}
          >
            {isUpdatingMeta ? "Saving…" : "Save config"}
          </Button>
        </div>
      ) : (
        <p className="truncate text-sm font-medium">
          {room.name && room.name.trim().length > 0
            ? room.name
            : `Room ${roomRef.slice(0, 8)}…`}
        </p>
      )}
    </header>
  )
}

