import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SLUG_TO_TYPE, TYPE_LABEL, TYPE_COLOR } from "@/lib/schemes";
import type { SchemeType } from "@/generated/prisma/enums";
import { cn } from "cn";
import ApplicationForm from "@/components/applications/ApplicationForm";

type Props = { params: { schemeId: string } };

export default async function ApplyPage({ params }: Props) {
  const session = await auth();

  const type = SLUG_TO_TYPE[params.schemeId];
  if (!type) notFound();

  const scheme = await prisma.scheme.findUnique({
    where: { type: type as SchemeType },
  });
  if (!scheme) notFound();

  const [profile, existingApplication, documentLibrary] = await Promise.all([
    session
      ? prisma.studentProfile.findUnique({ where: { userId: session.user.id } })
      : null,
    session
      ? prisma.application.findUnique({
          where: { userId_schemeId: { userId: session.user.id, schemeId: scheme.id } },
          include: { documents: { include: { document: true } } },
        })
      : null,
    session
      ? prisma.document.findMany({
          where: { userId: session.user.id },
          orderBy: { uploadedAt: "desc" },
        })
      : [],
  ]);

  const colors = TYPE_COLOR[scheme.type] ?? {
    badge: "bg-gray-100 text-gray-700",
    accent: "bg-gray-400",
  };

  return (
    <div>
      <Link
        href={`/schemes/${params.schemeId}`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-5"
      >
        <ArrowLeft size={14} />
        Back to scheme
      </Link>

      <div className="mb-6">
        <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium mb-2", colors.badge)}>
          {TYPE_LABEL[scheme.type]}
        </span>
        <h1 className="text-xl font-bold text-foreground">Apply — {scheme.name}</h1>
        {existingApplication?.status === "SUBMITTED" && (
          <div className="mt-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            You have already submitted an application for this scheme.{" "}
            <Link href={`/applications/${existingApplication.id}`} className="font-medium underline">
              View application →
            </Link>
          </div>
        )}
      </div>

      {existingApplication?.status !== "SUBMITTED" && (
        <ApplicationForm
          scheme={{
            id: scheme.id,
            type: scheme.type,
            name: scheme.name,
            requiredDocuments: scheme.requiredDocuments,
          }}
          profile={
            profile
              ? {
                  currentInstitution: profile.currentInstitution,
                  courseName: profile.courseName,
                  courseYear: profile.courseYear,
                  annualFamilyIncome: profile.annualFamilyIncome,
                }
              : null
          }
          existingApplication={
            existingApplication
              ? {
                  id: existingApplication.id,
                  institution: existingApplication.institution,
                  courseName: existingApplication.courseName,
                  courseYear: existingApplication.courseYear,
                  annualIncome: existingApplication.annualIncome,
                  countryOfStudy: existingApplication.countryOfStudy,
                  universityAbroad: existingApplication.universityAbroad,
                  researchTopic: existingApplication.researchTopic,
                  supervisorName: existingApplication.supervisorName,
                  documents: existingApplication.documents.map((d) => ({
                    documentId: d.documentId,
                    document: d.document,
                  })),
                }
              : null
          }
          documentLibrary={documentLibrary}
        />
      )}
    </div>
  );
}
