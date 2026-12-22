import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const TYPE_SHORT: Record<string, string> = {
  PRE_MATRIC: "PM",
  POST_MATRIC: "PoM",
  TOP_CLASS: "TC",
  NFST: "NF",
  NOS: "NOS",
};

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const application = await prisma.application.findUnique({
    where: { id: params.id },
    include: { scheme: true },
  });

  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (application.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (application.status !== "DRAFT") {
    return NextResponse.json({ error: "Application already submitted" }, { status: 400 });
  }

  const year = new Date().getFullYear();
  const typeShort = TYPE_SHORT[application.scheme.type] ?? "GEN";
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  const referenceNo = `JAGO-${year}-${typeShort}-${suffix}`;

  const updated = await prisma.application.update({
    where: { id: params.id },
    data: {
      status: "SUBMITTED",
      referenceNo,
      submittedAt: new Date(),
      statusHistory: {
        create: {
          fromStatus: "DRAFT",
          toStatus: "SUBMITTED",
          changedBy: session.user.id,
          remarks: "Submitted by student",
        },
      },
    },
  });

  return NextResponse.json(updated);
}
