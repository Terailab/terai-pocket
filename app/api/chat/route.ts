import { NextRequest } from "next/server";
import { ChatRequestSchema } from "@/lib/schema";
import { getProviderAvailability, processChatTurn } from "@/lib/llm-client";

export async function GET() {
  const availability = getProviderAvailability();
  return Response.json({
    ok: true,
    providers: availability,
  });
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      { error: "Body request harus berupa JSON valid." },
      { status: 400 },
    );
  }

  const parsed = ChatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Validasi request gagal.",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  try {
    const turn = await processChatTurn({
      message: parsed.data.message,
      todayIso: parsed.data.todayIso,
      pendingDraft: parsed.data.pendingDraft,
      summarySnapshot: parsed.data.summarySnapshot,
    });

    return Response.json(turn);
  } catch {
    return Response.json(
      { error: "Terjadi kesalahan saat memproses pesan." },
      { status: 500 },
    );
  }
}
