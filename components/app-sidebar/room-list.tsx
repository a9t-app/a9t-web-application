"use client"

import { useState } from "react"

import type { Room } from "@/lib/supabase"
import { SidebarMenu } from "@/components/ui/sidebar"

import { RoomDeleteDialog } from "./room-delete-dialog"
import { RoomItem } from "./room-item"
import { RoomMetadataDialog } from "./room-metadata-dialog"

interface RoomListProps {
  readonly rooms: Room[]
  readonly isLoading: boolean
  readonly pathname: string
  readonly currentUserId: string | null
  readonly onLinkClick: () => void
  readonly onRedirect: () => void
}

export function RoomList({
  rooms,
  isLoading,
  pathname,
  currentUserId,
  onLinkClick,
  onRedirect,
}: RoomListProps) {
  const [metadataDialogRoomId, setMetadataDialogRoomId] = useState<
    string | null
  >(null)
  const [deleteDialogRoomId, setDeleteDialogRoomId] = useState<string | null>(
    null,
  )

  const metadataRoom =
    metadataDialogRoomId === null
      ? null
      : rooms.find((r) => r.id === metadataDialogRoomId) ?? null
  const deleteRoom =
    deleteDialogRoomId === null
      ? null
      : rooms.find((r) => r.id === deleteDialogRoomId) ?? null

  if (isLoading) {
    return (
      <span className="px-2 text-xs text-muted-foreground">
        Loading rooms…
      </span>
    )
  }

  if (rooms.length === 0) {
    return (
      <span className="px-2 text-xs text-muted-foreground">
        No rooms yet.
      </span>
    )
  }

  return (
    <>
      <SidebarMenu>
        {rooms.map((room) => (
          <RoomItem
            key={room.id}
            room={room}
            isActive={pathname === `/room/${room.room_ref}`}
            isOwner={currentUserId === room.created_by}
            onLinkClick={onLinkClick}
            onOpenMetadata={() => setMetadataDialogRoomId(room.id)}
            onOpenDelete={() => setDeleteDialogRoomId(room.id)}
          />
        ))}
      </SidebarMenu>
      {metadataRoom ? (
        <RoomMetadataDialog
          room={metadataRoom}
          open
          onOpenChange={(open) => {
            if (open === false) setMetadataDialogRoomId(null)
          }}
          onSaved={() => setMetadataDialogRoomId(null)}
        />
      ) : null}
      {deleteRoom ? (
        <RoomDeleteDialog
          room={deleteRoom}
          open
          onOpenChange={(open) => {
            if (open === false) setDeleteDialogRoomId(null)
          }}
          onDeleted={() => setDeleteDialogRoomId(null)}
          currentPathname={pathname}
          onRedirect={onRedirect}
        />
      ) : null}
    </>
  )
}
