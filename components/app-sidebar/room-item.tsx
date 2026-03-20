"use client"

import Link from "next/link"
import { Lock, MoreHorizontal, MoreVertical, Pencil, Trash2 } from "lucide-react"

import type { Room } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

interface RoomItemProps {
  readonly room: Room
  readonly isActive: boolean
  readonly isOwner: boolean
  readonly onLinkClick: () => void
  readonly onOpenMetadata: () => void
  readonly onOpenDelete: () => void
}

export function RoomItem({
  room,
  isActive,
  isOwner,
  onLinkClick,
  onOpenMetadata,
  onOpenDelete,
}: RoomItemProps) {
  const href = `/room/${room.room_ref}`
  const displayName = room.name ?? `Room ${room.room_ref.slice(0, 8)}`

  return (
    <SidebarMenuItem>
      <div className="group/room-item flex min-w-0 items-center gap-0 rounded-md">
        <SidebarMenuButton
          asChild
          isActive={isActive}
          className="flex-1 min-w-0 justify-between gap-2 rounded-r-none border-r-0 bg-transparent text-xs hover:bg-transparent active:bg-transparent data-active:bg-transparent data-open:hover:bg-transparent group-hover/room-item:!bg-primary/10"
        >
          <Link
            href={href}
            onClick={onLinkClick}
            className="flex w-full min-w-0 items-center gap-2"
          >
            <span className="truncate">{displayName}</span>
            {room.mode === "read_only" ? (
              <Lock
                aria-hidden="true"
                className="h-2 w-2 shrink-0 text-muted-foreground"
              />
            ) : null}
          </Link>
        </SidebarMenuButton>
        {isOwner ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 rounded-l-none border-l border-border/50 bg-transparent opacity-0 transition-opacity hover:bg-primary/20 group-hover/room-item:bg-primary/10 group-hover/room-item:opacity-100"
                aria-label="Room options"
              >
                <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="right" sideOffset={4}>
              <DropdownMenuItem onClick={onOpenMetadata} className="cursor-pointer">
                <Pencil aria-hidden="true" className="mr-2 h-4 w-4" />
                Edit room
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={onOpenDelete}
                className="cursor-pointer text-destructive focus:text-destructive"
              >
                <Trash2 aria-hidden="true" className="mr-2 h-4 w-4" />
                Delete room
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </SidebarMenuItem>
  )
}
