import { getSession } from "@/lib/session";

function sanitizeUser(user) {
  if (!user) return null;

  return {
    role: user.role,
    address: user.address || null,
    npm: user.npm || null,
    name: user.name || null,
    chainId: user.chainId || null,
    loginMethod: user.loginMethod || null,
  };
}

export async function GET() {
  try {
    const session = await getSession();

    return Response.json({
      user: sanitizeUser(session.user),
    });
  } catch (error) {
    console.error("GET /api/auth/me error:", error);

    return Response.json(
      {
        message: "Gagal mengambil data session.",
      },
      { status: 500 }
    );
  }
}
