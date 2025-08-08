import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/token";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ requiresLogin: true }, { status: 401 });
  }

  const { token } = await req.json();
  if (!token) return NextResponse.json({ error: "Missing token" }, { status: 400 });

  try {
    const { slotId, nonce } = verifyToken(token);
    await prisma.usedToken.create({ data: { nonce, slotId } });

    await prisma.attendance.upsert({
      where: { userId_slotId: { userId: session.user.id, slotId } },
      create: {
        userId: session.user.id,
        slotId,
        ip: (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "").split(",")[0].trim(),
        ua: req.headers.get("user-agent") || "",
      },
      update: {},
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e?.name === "JsonWebTokenError" || e?.name === "TokenExpiredError") {
      return NextResponse.json({ error: "Token invalid/expired" }, { status: 400 });
    }
    if (String(e?.code) == "P2002") {
      return NextResponse.json({ error: "Token already used" }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
