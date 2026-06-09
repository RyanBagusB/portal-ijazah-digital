import { generateNonce } from "siwe";

import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();

    const nonce = generateNonce();

    session.siweNonce = nonce;

    await session.save();

    return Response.json({
      message: "Nonce berhasil dibuat.",
      nonce,
    });
  } catch (error) {
    console.error("GET /api/auth/issuer/nonce error:", error);

    return Response.json(
      {
        message: "Gagal membuat nonce.",
      },
      { status: 500 }
    );
  }
}
