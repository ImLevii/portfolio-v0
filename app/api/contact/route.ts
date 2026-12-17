import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email").max(200),
  subject: z.string().trim().min(1, "Subject is required").max(200),
  message: z.string().trim().min(1, "Message is required").max(5000),
  website: z.string().optional(), // honeypot: real users never fill this in
})

const RATE_LIMIT = 5 // messages per IP per hour

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, error: "Invalid request." }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 })
  }
  const { website, ...data } = parsed.data

  // Bots filling the honeypot get a fake success so they don't retry.
  if (website) return NextResponse.json({ success: true })

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || null

  try {
    if (ip) {
      const recent = await db.contactMessage.count({
        where: { ip, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
      })
      if (recent >= RATE_LIMIT) {
        return NextResponse.json({ success: false, error: "Too many messages. Please try again later." }, { status: 429 })
      }
    }

    await db.contactMessage.create({
      data: {
        ...data,
        ip,
        userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
        referrer: request.headers.get("referer")?.slice(0, 300) ?? null,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to save contact message:", error)
    return NextResponse.json({ success: false, error: "Could not send your message. Please try again." }, { status: 500 })
  }
}
