import type { Metadata } from "next"
import { RoomPageClient } from "./room-page-client"

interface RoomPageProps {
  params: Promise<{ room_ref: string }>
  searchParams: Promise<{ from?: string; room?: string }>
}

export async function generateMetadata({
  params,
  searchParams,
}: RoomPageProps): Promise<Metadata> {
  const { from, room } = await searchParams

  if (!from) return {}

  const { room_ref } = await params
  const roomLabel = room || `Room ${room_ref.slice(0, 8)}…`
  const title = `${from} invited you to join ${roomLabel}`
  const description =
    "Join this A9T room to collaborate with AI agents in real time."

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: "/favicon-196x196.png", alt: title }],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: ["/favicon-196x196.png"],
    },
  }
}

export default function RoomPage() {
  return <RoomPageClient />
}
