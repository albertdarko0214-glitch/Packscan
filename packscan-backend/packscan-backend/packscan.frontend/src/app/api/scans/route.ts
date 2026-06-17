import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = 20;

  const [scans, total] = await Promise.all([
    prisma.scan.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        createdAt: true,
        fileName: true,
        imageUrl: true,
        status: true,
        confidence: true,
        fields: true,
        result: true,
        durationMs: true,
      },
    }),
    prisma.scan.count({ where: { userId: session.user.id } }),
  ]);

  return NextResponse.json({ scans, total, page, pages: Math.ceil(total / limit) });
}
