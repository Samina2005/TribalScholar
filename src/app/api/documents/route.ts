import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { DocumentType } from "@/generated/prisma/enums";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = ["image/jpeg", "image/png", "application/pdf"];

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const documents = await prisma.document.findMany({
    where: { userId: session.user.id },
    orderBy: { uploadedAt: "desc" },
  });

  return NextResponse.json(documents);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const type = formData.get("type") as string | null;

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (!type) return NextResponse.json({ error: "Document type required" }, { status: 400 });
  if (!ALLOWED_MIME.includes(file.type)) {
    return NextResponse.json(
      { error: "Invalid file type. Only PDF, JPG, and PNG are allowed." },
      { status: 400 }
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File too large. Maximum size is 5 MB." }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = file.type === "application/pdf" ? ".pdf" : file.type === "image/png" ? ".png" : ".jpg";
  const safeFilename = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}${ext}`;
  const userDir = path.join(process.cwd(), "public", "uploads", session.user.id);

  await mkdir(userDir, { recursive: true });
  await writeFile(path.join(userDir, safeFilename), buffer);

  const fileUrl = `/uploads/${session.user.id}/${safeFilename}`;

  const document = await prisma.document.create({
    data: {
      userId: session.user.id,
      type: type as DocumentType,
      fileName: file.name,
      fileUrl,
      fileSize: file.size,
      mimeType: file.type,
    },
  });

  return NextResponse.json(document, { status: 201 });
}
