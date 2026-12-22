import Link from "next/link";
import { FileText, ArrowRight, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { cn } from "cn";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TYPE_LABEL, TYPE_COLOR, TYPE_TO_SLUG } from "@/lib/schemes";

function statusMeta(status: string) {
  switch (status) {
    case "DRAFT":
      return { label: "Draft", color: "bg-gray-100 text-gray-600", icon: Clock };
    case "SUBMITTED":
      return { label: "Submitted", color: "bg-blue-100 text-blue-700", icon: FileText };
    case "UNDER_REVIEW":
      return { label: "Under Review", color: "bg-amber-100 text-amber-700", icon: AlertCircle };
    case "APPROVED":
      return { label: "Approved", color: "bg-green-100 text-green-700", icon: CheckCircle2 };
    case "REJECTED":
      return { label: "Rejected", color: "bg-red-100 text-red-700", icon: XCircle };
    case "DISBURSED":
      return { label: "Disbursed", color: "bg-purple-100 text-purple-700", icon: CheckCircle2 };
    default:
      return { label: status, color: "bg-gray-100 text-gray-600", icon: FileText };
  }
}

function fmtDate(d: Date | null) {
  if (!d) return null;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function ApplicationsPage() {
  const session = await auth();

  const applications = session
    ? await prisma.application.findMany({
        where: { userId: session.user.id },
        include: { scheme: true },
        orderBy: { updatedAt: "desc" },
      })
    : [];

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-foreground">My Applications</h1>
        <Link
          href="/schemes"
          className="text-sm font-medium text-primary hover:underline"
        >
          + Apply for a scheme
        </Link>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-white p-10 text-center">
          <FileText size={36} className="text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm font-medium text-foreground">No applications yet</p>
          <p className="text-xs text-muted-foreground mt-1 mb-4">
            Browse available schemes and apply for the ones you are eligible for.
          </p>
          <Link
            href="/schemes"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Browse Schemes
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const { label, color, icon: Icon } = statusMeta(app.status);
            const schemeColors = TYPE_COLOR[app.scheme.type] ?? { accent: "bg-gray-400", badge: "bg-gray-100 text-gray-700" };
            const slug = TYPE_TO_SLUG[app.scheme.type] ?? app.scheme.type.toLowerCase();

            return (
              <Link
                key={app.id}
                href={`/applications/${app.id}`}
                className="flex overflow-hidden rounded-xl border border-border bg-white hover:shadow-sm hover:border-primary/30 transition-all group"
              >
                <div className={cn("w-1 shrink-0", schemeColors.accent)} />
                <div className="flex-1 p-4 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium", schemeColors.badge)}>
                        {TYPE_LABEL[app.scheme.type]}
                      </span>
                      <p className="text-sm font-medium text-foreground mt-1 truncate">
                        {app.scheme.name}
                      </p>
                      {app.referenceNo && (
                        <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                          Ref: {app.referenceNo}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 flex flex-col items-end gap-1.5">
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium", color)}>
                        <Icon size={10} />
                        {label}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {app.status === "SUBMITTED" && app.submittedAt
                          ? `Submitted ${fmtDate(app.submittedAt)}`
                          : `Updated ${fmtDate(app.updatedAt)}`}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center pr-3">
                  <ArrowRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
