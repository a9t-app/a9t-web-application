"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Plus } from "lucide-react"

import { useRooms } from "@/hooks/use-rooms"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { ModeToggle } from "../toggle-theme"

import { NavUser } from "./nav-user"
import { RoomList } from "./room-list"

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { setOpenMobile, isMobile } = useSidebar()
  const { user, rooms, isLoading, isCreating, createError, createRoom } =
    useRooms()

  function handleLinkClick() {
    if (isMobile) setOpenMobile(false)
  }

  function handleRedirectAfterDelete() {
    router.replace("/room")
  }

  return (
    <Sidebar collapsible="offcanvas" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-2">
            <SidebarMenuButton size="lg" asChild className="bg-primary/5">
              <Link
                href="/room"
                className="flex items-center justify-center gap-2"
                onClick={handleLinkClick}
              >
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <span className="text-sm font-bold">A9T</span>
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="font-semibold">A9T</span>
                  <span className="text-xs text-muted-foreground">
                    MCP rooms
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
            <ModeToggle />
          </SidebarMenuItem>
        </SidebarMenu>
        <Button
          className="mt-2 w-full justify-center gap-2 rounded-lg"
          size="sm"
          disabled={isCreating}
          onClick={createRoom}
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          {isCreating ? "Creating…" : "New Room"}
        </Button>
        {createError ? (
          <p role="alert" className="mt-2 text-xs text-destructive">
            {createError}
          </p>
        ) : null}
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel>Rooms</SidebarGroupLabel>
          <SidebarGroupContent>
            <RoomList
              rooms={rooms}
              isLoading={isLoading}
              pathname={pathname}
              currentUserId={user?.id ?? null}
              onLinkClick={handleLinkClick}
              onRedirect={handleRedirectAfterDelete}
            />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter className="px-2 pb-2">
        {user ? <NavUser user={user} /> : null}
      </SidebarFooter>
    </Sidebar>
  )
}
