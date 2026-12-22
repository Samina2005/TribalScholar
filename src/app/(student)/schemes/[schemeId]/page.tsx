import { notFound } from "next/navigation";
import Link from "next/link";
import { cn } from "cn";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SLUG_TO_TYPE, TYPE_LABEL, TYPE_COLOR, DOC_LABELS } from "@/lib/schemes";
import type { SchemeType } from "@/generated/prisma/enums";

type Props = { params: { schemeId: string } };

export default async function SchemeDetailPage({ params }: Props) {
  const type = SLUG_TO_TYPE[params.schemeId];
  if (!type) notFound();

  const scheme = await prisma.scheme.findUnique({
    where: { type: type as SchemeType },
  });
  if (!scheme) notFound();

  const colors = TYPE_COLOR[scheme.type] ?? {
    badge: "bg-gray-100 text-gray-700",
    accent: "bg-gray-400",
    ring: "border-gray-200",
  };

  const docs: string[] = JSON.parse(scheme.requiredDocuments);
  const otherAllowances: Record<string, number> = scheme.otherAllowances
    ? JSON.parse(scheme.otherAllowances)
    : {};

  function fmtDate(d: Date | null) {
    if (!d) return "—";
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function fmtMoney(n: number | null) {
    if (!n) return "—";
    return `₹${n.toLocaleString("en-IN")}`;
  }

  return (
    <div className="max-w-3xl">
      <Link
        href="/schemes"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-5"
      >
        <ArrowLeft size={14} />
        All Schemes
      </Link>

      {/* Header card */}
      <div className="bg-white rounded-xl border border-border p-6 mb-4">
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium mb-3",
            colors.badge
          )}
        >
          {TYPE_LABEL[scheme.type]}
        </span>
        <h1 className="text-xl font-bold text-foreground mb-2">{scheme.name}</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {scheme.description}
        </p>

        <div className="mt-5">
          <Link
            href={`/apply/${params.schemeId}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/80 transition-colors"
          >
            Apply Now
          </Link>
        </div>
      </div>

      {/* Eligibility */}
      <div className="bg-white rounded-xl border border-border p-6 mb-4">
        <h2 className="text-sm font-semibold text-foreground mb-4">
          Eligibility Criteria
        </h2>
        <dl className="divide-y divide-border">
          <div className="flex justify-between py-2.5 text-sm">
            <dt className="text-muted-foreground">Category</dt>
            <dd className="font-medium">Scheduled Tribe (ST) only</dd>
          </div>
          {(scheme.minClass || scheme.maxClass) && (
            <div className="flex justify-between py-2.5 text-sm">
              <dt className="text-muted-foreground">Class / Level</dt>
              <dd className="font-medium">
                Class {scheme.minClass}
                {scheme.maxClass ? `–${scheme.maxClass}` : "+"}
              </dd>
            </div>
          )}
          {scheme.maxAnnualIncome && (
            <div className="flex justify-between py-2.5 text-sm">
              <dt className="text-muted-foreground">Annual Family Income</dt>
              <dd className="font-medium">
                Up to ₹{scheme.maxAnnualIncome.toLocaleString("en-IN")}
              </dd>
            </div>
          )}
          {scheme.minPercentage && (
            <div className="flex justify-between py-2.5 text-sm">
              <dt className="text-muted-foreground">Minimum Marks</dt>
              <dd className="font-medium">{scheme.minPercentage}% in last exam</dd>
            </div>
          )}
          {scheme.maxAge && (
            <div className="flex justify-between py-2.5 text-sm">
              <dt className="text-muted-foreground">Maximum Age</dt>
              <dd className="font-medium">{scheme.maxAge} years</dd>
            </div>
          )}
          <div className="flex justify-between py-2.5 text-sm">
            <dt className="text-muted-foreground">Hostellers only</dt>
            <dd className="font-medium">
              {scheme.hostellersOnly ? "Yes" : "No — open to all"}
            </dd>
          </div>
        </dl>
      </div>

      {/* Benefits */}
      <div className="bg-white rounded-xl border border-border p-6 mb-4">
        <h2 className="text-sm font-semibold text-foreground mb-4">
          Financial Benefits
        </h2>
        <dl className="divide-y divide-border">
          {scheme.maintenanceAllowance && (
            <div className="flex justify-between py-2.5 text-sm">
              <dt className="text-muted-foreground">Maintenance Allowance</dt>
              <dd className="font-medium text-green-700">
                {fmtMoney(scheme.maintenanceAllowance)}/month
              </dd>
            </div>
          )}
          {scheme.tuitionFee && (
            <div className="flex justify-between py-2.5 text-sm">
              <dt className="text-muted-foreground">Tuition Fee</dt>
              <dd className="font-medium text-green-700">
                Up to {fmtMoney(scheme.tuitionFee)}
              </dd>
            </div>
          )}
          {Object.entries(otherAllowances).map(([key, amount]) => (
            <div key={key} className="flex justify-between py-2.5 text-sm">
              <dt className="text-muted-foreground capitalize">
                {key.replace(/_/g, " ")}
              </dt>
              <dd className="font-medium text-green-700">
                {fmtMoney(amount)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Documents */}
      <div className="bg-white rounded-xl border border-border p-6 mb-4">
        <h2 className="text-sm font-semibold text-foreground mb-4">
          Required Documents
        </h2>
        <ul className="space-y-2">
          {docs.map((doc) => (
            <li key={doc} className="flex items-center gap-2 text-sm">
              <CheckCircle size={14} className="text-primary shrink-0" />
              <span>{DOC_LABELS[doc] ?? doc}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Application window */}
      {(scheme.applicationOpenDate || scheme.applicationCloseDate) && (
        <div className="bg-white rounded-xl border border-border p-6 mb-4">
          <h2 className="text-sm font-semibold text-foreground mb-4">
            Application Window
          </h2>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            {scheme.applicationOpenDate && (
              <div>
                <dt className="text-xs text-muted-foreground mb-1">Opens</dt>
                <dd className="font-medium">
                  {fmtDate(scheme.applicationOpenDate)}
                </dd>
              </div>
            )}
            {scheme.applicationCloseDate && (
              <div>
                <dt className="text-xs text-muted-foreground mb-1">Closes</dt>
                <dd className="font-medium">
                  {fmtDate(scheme.applicationCloseDate)}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}
