import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const application = await prisma.application.findUnique({
    where: { id: params.id },
    include: {
      scheme: true,
      documents: { include: { document: true } },
      statusHistory: { orderBy: { changedAt: "asc" } },
    },
  });

  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (application.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(application);
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const application = await prisma.application.findUnique({ where: { id: params.id } });
  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (application.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (application.status !== "DRAFT") {
    return NextResponse.json({ error: "Cannot edit a submitted application" }, { status: 400 });
  }

  const body = await req.json();
  const {
    institution,
    courseName,
    courseYear,
    annualIncome,
    countryOfStudy,
    universityAbroad,
    researchTopic,
    supervisorName,
  } = body;

  const updated = await prisma.application.update({
    where: { id: params.id },
    data: {
      institution: institution ?? null,
      courseName: courseName ?? null,
      courseYear: courseYear ? Number(courseYear) : null,
      annualIncome: annualIncome ? Number(annualIncome) : null,
      countryOfStudy: countryOfStudy ?? null,
      universityAbroad: universityAbroad ?? null,
      researchTopic: researchTopic ?? null,
      supervisorName: supervisorName ?? null,
    },
    include: { scheme: true },
  });

  return NextResponse.json(updated);
}
