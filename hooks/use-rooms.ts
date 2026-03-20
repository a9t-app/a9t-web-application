"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"

import { supabase, type Room } from "@/lib/supabase"

const ROOM_COLUMNS =
  "id, room_ref, created_by, mode, created_at, updated_at, name, max_capacity, agent_count, participant_count" as const

export interface UseRoomsReturn {
  user: { id: string; email?: string; user_metadata?: unknown } | null
  rooms: Room[]
  isLoading: boolean
  isCreating: boolean
  createError: string | null
  createRoom: () => Promise<void>
}

export function useRooms(): UseRoomsReturn {
  const router = useRouter()
  const [user, setUser] = useState<UseRoomsReturn["user"]>(null)
  const [rooms, setRooms] = useState<Room[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser()

      if (!currentUser) return

      setUser(currentUser)

      const { data, error } = await supabase
        .from("rooms")
        .select(ROOM_COLUMNS)
        .order("created_at", { ascending: false })

      if (error) {
        console.error(error)
        setRooms([])
      } else {
        setRooms((data ?? []) as Room[])
      }

      setIsLoading(false)
    }

    void load()
  }, [])

  useEffect(() => {
    function handleRoomUpdated(e: Event) {
      const room = (e as CustomEvent<Room>).detail
      setRooms((prev) =>
        prev.map((r) => (r.id === room.id ? { ...r, ...room } : r)),
      )
    }

    function handleRoomDeleted(e: Event) {
      const id = (e as CustomEvent<string>).detail
      setRooms((prev) => prev.filter((r) => r.id !== id))
    }

    function handleRoomJoined(e: Event) {
      const room = (e as CustomEvent<Room>).detail
      setRooms((prev) =>
        prev.some((r) => r.id === room.id) ? prev : [room, ...prev],
      )
    }

    globalThis.addEventListener("room:updated", handleRoomUpdated)
    globalThis.addEventListener("room:deleted", handleRoomDeleted)
    globalThis.addEventListener("room:joined", handleRoomJoined)

    return () => {
      globalThis.removeEventListener("room:updated", handleRoomUpdated)
      globalThis.removeEventListener("room:deleted", handleRoomDeleted)
      globalThis.removeEventListener("room:joined", handleRoomJoined)
    }
  }, [])

  const createRoom = useCallback(async () => {
    setCreateError(null)
    setIsCreating(true)

    try {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser()

      if (!currentUser) {
        setCreateError("Not signed in. Please sign in again.")
        return
      }

      const { data, error } = await supabase
        .from("rooms")
        .insert({
          created_by: currentUser.id,
          mode: "intervention",
          max_capacity: 10,
        })
        .select(ROOM_COLUMNS)
        .single()

      if (error) {
        setCreateError(error.message)
        console.error(error)
        return
      }

      if (data) {
        const typed = data as Room
        setRooms((prev) => [typed, ...prev])
        router.replace(`/room/${typed.room_ref}`)
      }
    } finally {
      setIsCreating(false)
    }
  }, [router])

  return { user, rooms, isLoading, isCreating, createError, createRoom }
}
