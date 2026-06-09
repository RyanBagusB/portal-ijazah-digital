import { getSession } from "@/lib/session";

export async function POST() {
  try {
    const session = await getSession();

    session.destroy();

    return Response.json({
      message: "Logout berhasil.",
      redirectTo: "/",
    });
  } catch (error) {
    console.error("POST /api/auth/logout error:", error);

    return Response.json(
      {
        message: "Gagal logout.",
      },
      { status: 500 }
    );
  }
}
