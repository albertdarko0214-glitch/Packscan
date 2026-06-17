import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Anthropic from "@anthropic-ai/sdk";
import { PLANS } from "@/lib/stripe";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { subscription: true },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Check quota
  const plan = PLANS[user.plan];
  const now = new Date();
  const resetAt = new Date(user.scansResetAt);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const scansThisMonth = resetAt < monthStart ? 0 : user.scansThisMonth;

  if (plan.scansPerMonth !== Infinity && scansThisMonth >= plan.scansPerMonth) {
    return NextResponse.json(
      { error: "Monthly scan limit reached. Upgrade your plan to continue." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const { imageBase64, imageMime, imageUrl, fields, fileName } = body;

  if (!fields?.length) {
    return NextResponse.json({ error: "No fields selected." }, { status: 400 });
  }

  // Create scan record
  const scan = await prisma.scan.create({
    data: {
      userId: user.id,
      fields,
      fileName,
      imageUrl,
      status: "PROCESSING",
    },
  });

  const start = Date.now();
  const schemaDesc = fields.map((f: string) => `"${f}": string or null`).join(", ");
  const prompt = `You are PackScan AI. Analyse this product packaging image carefully.

Extract ONLY the following fields and return a valid JSON object with no markdown:
{ ${schemaDesc}, "confidence": number 0-1, "notes": string }

Rules:
- null for any field not visible.
- confidence = how clearly requested fields are readable (0=nothing, 1=perfect).
- notes = one sentence about image quality or caveats.
- For list fields (ingredients, allergens, certifications) use an array of strings.
- Do not invent data.`;

  try {
    let imageContent: Anthropic.ImageBlockParam;
    if (imageBase64) {
      imageContent = {
        type: "image",
        source: { type: "base64", media_type: imageMime ?? "image/jpeg", data: imageBase64 },
      };
    } else if (imageUrl) {
      imageContent = {
        type: "image",
        source: { type: "url", url: imageUrl },
      };
    } else {
      throw new Error("No image provided.");
    }

    const response = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [imageContent, { type: "text", text: prompt }],
        },
      ],
    });

    const raw = response.content.map((b) => ("text" in b ? b.text : "")).join("");
    const clean = raw.replace(/```json|```/g, "").trim();
    const result = JSON.parse(clean);
    const durationMs = Date.now() - start;

    await prisma.scan.update({
      where: { id: scan.id },
      data: { result, confidence: result.confidence, status: "COMPLETE", durationMs },
    });

    // Increment usage
    await prisma.user.update({
      where: { id: user.id },
      data: {
        scansThisMonth: resetAt < monthStart ? 1 : { increment: 1 },
        scansResetAt: resetAt < monthStart ? now : undefined,
      },
    });

    return NextResponse.json({ scanId: scan.id, result, durationMs });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Extraction failed";
    await prisma.scan.update({
      where: { id: scan.id },
      data: { status: "FAILED", error: msg },
    });
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
