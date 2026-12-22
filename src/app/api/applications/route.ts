import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const applications = await prisma.application.findMany({
    where: { userId: session.user.id },
    include: { scheme: true },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(applications);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const {
    schemeId,
    institution,
    courseName,
    courseYear,
    annualIncome,
    countryOfStudy,
    universityAbroad,
    researchTopic,
    supervisorName,
  } = body;

  if (!schemeId) {
    return NextResponse.json({ error: "schemeId required" }, { status: 400 });
  }

  const application = await prisma.application.upsert({
    where: { userId_schemeId: { userId: session.user.id, schemeId } },
    create: {
      userId: session.user.id,
      schemeId,
      status: "DRAFT",
      institution: institution ?? null,
      courseName: courseName ?? null,
      courseYear: courseYear ? Number(courseYear) : null,
      annualIncome: annualIncome ? Number(annualIncome) : null,
      countryOfStudy: countryOfStudy ?? null,
      universityAbroad: universityAbroad ?? null,
      researchTopic: researchTopic ?? null,
      supervisorName: supervisorName ?? null,
    },
    update: {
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

  return NextResponse.json(application, { status: 201 });
}
