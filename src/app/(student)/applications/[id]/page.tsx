import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, FileText, Clock } from "lucide-react";
import { cn } from "cn";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TYPE_LABEL, TYPE_COLOR, TYPE_TO_SLUG, DOC_LABELS } from "@/lib/schemes";

type Props = { params: { id: string }; searchParams: { submitted?: string } };

function statusMeta(status: string) {
  const map: Record<string, { label: string; color: string; desc: string }> = {
    DRAFT: { label: "Draft", color: "bg-gray-100 text-gray-600", desc: "Not yet submitted" },
    SUBMITTED: { label: "Submitted", color: "bg-blue-100 text-blue-700", desc: "Awaiting review" },
    UNDER_REVIEW: { label: "Under Review", color: "bg-amber-100 text-amber-700", desc: "Being reviewed by district office" },
    APPROVED: { label: "Approved", color: "bg-green-100 text-green-700", desc: "Your application has been approved" },
    REJECTED: { label: "Rejected", color: "bg-red-100 text-red-700", desc: "Application was not approved" },
    DISBURSED: { label: "Disbursed", color: "bg-purple-100 text-purple-700", desc: "Scholarship amount has been disbursed" },
  };
  return map[status] ?? { label: status, color: "bg-gray-100 text-gray-600", desc: "" };
}

function fmtDate(d: Date | null | undefined) {
  if (!d) return "—";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
}

function fmtBytes(b: number) {
  if (b >= 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(b / 1024)} KB`;
}

export default async function ApplicationDetailPage({ params, searchParams }: Props) {
  const session = await auth();
  if (!session) redirect("/login");

  const application = await prisma.application.findUnique({
    where: { id: params.id },
    include: {
      scheme: true,
      documents: { include: { document: true }, orderBy: { attachedAt: "asc" } },
      statusHistory: { orderBy: { changedAt: "asc" } },
    },
  });

  if (!application) notFound();
  if (application.userId !== session.user.id) notFound();

  const { label, color, desc } = statusMeta(application.status);
  const schemeColors = TYPE_COLOR[application.scheme.type] ?? { accent: "bg-gray-400", badge: "bg-gray-100 text-gray-700" };
  const slug = TYPE_TO_SLUG[application.scheme.type] ?? application.scheme.type.toLowerCase();
  const justSubmitted = searchParams.submitted === "1";

  return (
    <div className="max-w-2xl">
      <Link
        href="/applications"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-5"
      >
        <ArrowLeft size={14} />
        All applications
      </Link>

      {/* Submission success banner */}
      {justSubmitted && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
          <CheckCircle2 size={20} className="text-green-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-green-800">Application submitted successfully!</p>
            <p className="text-xs text-green-700 mt-0.5">
              Your reference number is{" "}
              <span className="font-mono font-bold">{application.referenceNo}</span>. Keep this safe for future correspondence.
            </p>
          </div>
        </div>
      )}

      {/* Header card */}
      <div className="rounded-xl border border-border bg-white overflow-hidden mb-4">
        <div className={cn("h-1.5", schemeColors.accent)} />
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium mb-2", schemeColors.badge)}>
                {TYPE_LABEL[application.scheme.type]}
              </span>
              <h1 className="text-lg font-bold text-foreground">{application.scheme.name}</h1>
              {application.referenceNo && (
                <p className="text-xs text-muted-foreground font-mono mt-1">
                  Ref: {application.referenceNo}
                </p>
              )}
            </div>
            <div className="shrink-0 flex flex-col items-end gap-1.5">
              <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", color)}>
                {label}
              </span>
              <span className="text-[10px] text-muted-foreground">{desc}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Application details */}
      <div className="rounded-xl border border-border bg-white divide-y divide-border mb-4">
        <div className="px-5 py-3">
          <p className="text-xs font-semibold text-foreground">Application Details</p>
        </div>
        {[
          { label: "Institution", value: application.institution },
          { label: "Course", value: application.courseName },
          { label: "Year", value: application.courseYear ? `Year ${application.courseYear}` : null },
          {
            label: "Annual Family Income",
            value: application.annualIncome
              ? `₹${application.annualIncome.toLocaleString("en-IN")}`
              : null,
          },
          { label: "Country of Study", value: application.countryOfStudy },
          { label: "University Abroad", value: application.universityAbroad },
          { label: "Research Topic", value: application.researchTopic },
          { label: "Supervisor", value: application.supervisorName },
          { label: "Submitted", value: fmtDate(application.submittedAt) },
        ]
          .filter((r) => r.value)
          .map((row) => (
            <div key={row.label} className="flex justify-between px-5 py-2.5 text-sm">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-medium text-foreground">{row.value}</span>
            </div>
          ))}
      </div>

      {/* Documents */}
      {application.documents.length > 0 && (
        <div className="rounded-xl border border-border bg-white mb-4">
          <div className="px-5 py-3 border-b border-border">
            <p className="text-xs font-semibold text-foreground">Attached Documents</p>
          </div>
          <ul className="divide-y divide-border">
            {application.documents.map(({ document }) => (
              <li key={document.id} className="flex items-center gap-3 px-5 py-3">
                <FileText size={16} className="text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{document.fileName}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {DOC_LABELS[document.type] ?? document.type} · {fmtBytes(document.fileSize)}
                  </p>
                </div>
                <a
                  href={document.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-xs font-medium text-primary hover:underline"
                >
                  View
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Status timeline */}
      {application.statusHistory.length > 0 && (
        <div className="rounded-xl border border-border bg-white mb-4">
          <div className="px-5 py-3 border-b border-border">
            <p className="text-xs font-semibold text-foreground">Status Timeline</p>
          </div>
          <ul className="divide-y divide-border">
            {application.statusHistory.map((h) => {
              const meta = statusMeta(h.toStatus);
              return (
                <li key={h.id} className="flex items-start gap-3 px-5 py-3">
                  <Clock size={14} className="text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium", meta.color)}>
                        {meta.label}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {fmtDate(h.changedAt)}
                      </span>
                    </div>
                    {h.remarks && (
                      <p className="text-xs text-muted-foreground mt-0.5">{h.remarks}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Continue draft link */}
      {application.status === "DRAFT" && (
        <Link
          href={`/apply/${slug}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Continue Application →
        </Link>
      )}
    </div>
  );
}
