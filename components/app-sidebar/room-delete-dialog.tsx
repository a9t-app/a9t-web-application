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

interface RoomDeleteDialogProps {
  readonly room: Room
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly onDeleted: () => void
  readonly currentPathname: string
  readonly onRedirect: () => void
}

export function RoomDeleteDialog({
  room,
  open,
  onOpenChange,
  onDeleted,
  currentPathname,
  onRedirect,
}: RoomDeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    setIsDeleting(true)
    const { error } = await supabase.from("rooms").delete().eq("id", room.id)
    setIsDeleting(false)
    if (error) {
      console.error(error)
      return
    }
    globalThis.dispatchEvent(
      new CustomEvent("room:deleted", { detail: room.id }),
    )
    onDeleted()
    onOpenChange(false)
    if (currentPathname === `/room/${room.room_ref}`) {
      onRedirect()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete room?</DialogTitle>
          <DialogDescription>
            This will permanently delete this room and all of its messages. This
            action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={handleDelete}
          >
            {isDeleting ? "Deleting…" : "Delete room"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
