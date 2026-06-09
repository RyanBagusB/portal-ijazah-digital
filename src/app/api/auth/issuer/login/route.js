import { SiweMessage } from "siwe";

import { getSession } from "@/lib/session";

function getAllowedIssuerAddresses() {
  return (process.env.ISSUER_ADDRESSES || "")
    .split(",")
    .map((address) => address.trim().toLowerCase())
    .filter(Boolean);
}

function getRequestDomain(request) {
  return request.headers.get("host");
}

function parseSiweMessage(message) {
  try {
    return new SiweMessage(JSON.parse(message));
  } catch {
    return new SiweMessage(message);
  }
}

function sanitizeIssuerSession(user) {
  return {
    role: user.role,
    address: user.address,
    chainId: user.chainId,
    name: user.name,
    loginMethod: user.loginMethod,
  };
}

export async function POST(request) {
  try {
    const body = await request.json();

    const message = body.message;
    const signature = body.signature;

    if (!message || !signature) {
      return Response.json(
        {
          message: "Message dan signature wajib dikirim.",
        },
        { status: 400 }
      );
    }

    const session = await getSession();

    if (!session.siweNonce) {
      return Response.json(
        {
          message: "Nonce tidak ditemukan. Silakan ulangi login.",
        },
        { status: 400 }
      );
    }

    const siweMessage = parseSiweMessage(message);

    const domain = getRequestDomain(request);

    const verification = await siweMessage.verify({
      signature,
      domain,
      nonce: session.siweNonce,
    });

    if (!verification.success) {
      return Response.json(
        {
          message: "Verifikasi signature gagal.",
        },
        { status: 401 }
      );
    }

    const address = siweMessage.address;

    const allowedIssuers = getAllowedIssuerAddresses();

    if (!allowedIssuers.includes(address.toLowerCase())) {
      return Response.json(
        {
          message: "Wallet ini tidak terdaftar sebagai issuer.",
        },
        { status: 403 }
      );
    }

    session.user = {
      role: "issuer",
      address,
      chainId: siweMessage.chainId,
      name: "Issuer Admin",
      loginMethod: "siwe",
    };

    delete session.siweNonce;

    await session.save();

    return Response.json({
      message: "Login issuer berhasil.",
      redirectTo: "/issuer/dashboard",
      user: sanitizeIssuerSession(session.user),
    });
  } catch (error) {
    console.error("POST /api/auth/issuer/login error:", error);

    return Response.json(
      {
        message: "Terjadi kesalahan saat login issuer.",
      },
      { status: 500 }
    );
  }
}
