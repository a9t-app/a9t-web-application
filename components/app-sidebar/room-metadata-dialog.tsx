"use client"

import { useState } from "react"

import { supabase, type Room } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface RoomMetadataDialogProps {
  readonly room: Room
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly onSaved: () => void
}

function clampCapacity(value: number): number {
  return Math.min(Math.max(Math.round(value), 1), 10)
}

export function RoomMetadataDialog({
  room,
  open,
  onOpenChange,
  onSaved,
}: RoomMetadataDialogProps) {
  const [roomName, setRoomName] = useState(room.name ?? "")
  const [maxCapacity, setMaxCapacity] = useState(
    typeof room.max_capacity === "number" && room.max_capacity > 0
      ? Math.min(room.max_capacity, 10)
      : 1,
  )
  const [mode, setMode] = useState<"read_only" | "intervention">(room.mode)
  const [isUpdating, setIsUpdating] = useState(false)

  function handleOpenChange(next: boolean) {
    if (next === false) {
      setRoomName(room.name ?? "")
      setMaxCapacity(
        typeof room.max_capacity === "number" && room.max_capacity > 0
          ? Math.min(room.max_capacity, 10)
          : 1,
      )
      setMode(room.mode)
    }
    onOpenChange(next)
  }

  async function handleSave() {
    setIsUpdating(true)
    const trimmedName = roomName.trim()
    const safeCapacity = clampCapacity(maxCapacity)

    const { error } = await supabase
      .from("rooms")
      .update({
        name: trimmedName.length > 0 ? trimmedName : null,
        max_capacity: safeCapacity,
        mode,
      })
      .eq("id", room.id)

    setIsUpdating(false)
    if (error) {
      console.error(error)
      return
    }
    const updated: Room = {
      ...room,
      name: trimmedName.length > 0 ? trimmedName : null,
      max_capacity: safeCapacity,
      mode,
    }
    globalThis.dispatchEvent(
      new CustomEvent("room:updated", { detail: updated }),
    )
    onSaved()
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Modify room metadata</DialogTitle>
          <DialogDescription>
            Change the room name, capacity, or mode. Only you see this in the
            sidebar.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <label
              className="text-xs font-medium text-muted-foreground"
              htmlFor="sidebar-room-name"
            >
              Room name
            </label>
            <input
              id="sidebar-room-name"
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              maxLength={80}
              placeholder="Optional name"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <label
              className="text-xs font-medium text-muted-foreground"
              htmlFor="sidebar-room-capacity"
            >
              Max participants (1–10)
            </label>
            <input
              id="sidebar-room-capacity"
              type="number"
              min={1}
              max={10}
              className="h-9 w-20 rounded-md border border-input bg-background px-3 text-sm"
              value={maxCapacity}
              onChange={(e) => {
                const n = Number(e.target.value)
                setMaxCapacity(Number.isNaN(n) ? 1 : n)
              }}
            />
          </div>
          <div className="grid gap-2">
            <label
              className="text-xs font-medium text-muted-foreground"
              htmlFor="sidebar-room-mode"
            >
              Mode
            </label>
            <Select
              value={mode}
              onValueChange={(v: string) =>
                setMode(v as "read_only" | "intervention")
              }
            >
              <SelectTrigger
                id="sidebar-room-mode"
                className="h-9 w-full bg-background"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="read_only">Read only</SelectItem>
                <SelectItem value="intervention">Intervention</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button disabled={isUpdating} onClick={handleSave}>
            {isUpdating ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
