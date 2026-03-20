"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronsUpDown, LogOut, Settings, User } from "lucide-react"

import { supabase } from "@/lib/supabase"
import { getDisplayName } from "@/lib/user"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

interface NavUserProps {
  readonly user: { id: string; email?: string; user_metadata?: unknown }
}

export function NavUser({ user }: NavUserProps) {
  const router = useRouter()
  const { isMobile, setOpenMobile } = useSidebar()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const displayName = getDisplayName(user)

  function handleNavigation(path: string) {
    if (isMobile) setOpenMobile(false)
    router.push(path)
  }

  async function handleLogout() {
    setIsSigningOut(true)
    try {
      await supabase.auth.signOut()
      router.replace("/login")
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="text-foreground! hover:bg-accent! hover:text-accent-foreground! data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              aria-label="Profile menu"
            >
              <User aria-hidden="true" className="size-5 sm:size-6" />
              <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{displayName}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {user.email}
                </span>
              </div>
              <ChevronsUpDown
                aria-hidden="true"
                className="ml-auto size-4 shrink-0"
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <User
                  aria-hidden="true"
                  className="size-5 shrink-0 sm:size-6"
                />
                <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{displayName}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => handleNavigation("/settings")}
                className="cursor-pointer"
              >
                <Settings aria-hidden="true" className="size-4" />
                Account Settings
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              disabled={isSigningOut}
              variant="destructive"
              className="cursor-pointer"
              aria-label="Sign out"
            >
              <LogOut aria-hidden="true" className="size-4" />
              {isSigningOut ? "Signing out…" : "Sign Out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
