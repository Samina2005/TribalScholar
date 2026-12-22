import Link from "next/link";
import { cn } from "cn";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  TYPE_LABEL,
  TYPE_COLOR,
  TYPE_TO_SLUG,
  formatCurrency,
} from "@/lib/schemes";
import {
  BookOpen,
  FileText,
  User,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  IndianRupee,
} from "lucide-react";

// ─── Profile completeness ────────────────────────────────────────────────────

type Profile = Awaited<
  ReturnType<typeof prisma.studentProfile.findUnique>
>;

const PROFILE_FIELDS: (keyof NonNullable<Profile>)[] = [
  "dateOfBirth",
  "gender",
  "addressLine1",
  "state",
  "casteCategory",
  "annualFamilyIncome",
  "currentInstitution",
  "bankAccountNumber",
];

function profileCompleteness(profile: Profile | null): number {
  if (!profile) return 0;
  const filled = PROFILE_FIELDS.filter((f) => profile[f] != null).length;
  return Math.round((filled / PROFILE_FIELDS.length) * 100);
}

// ─── Scheme matching ─────────────────────────────────────────────────────────

type Scheme = Awaited<
  ReturnType<typeof prisma.scheme.findMany>
>[number];

function matchSchemes(profile: Profile | null, schemes: Scheme[]): string[] {
  if (!profile) return [];
  return schemes
    .filter((s) => {
      if (s.maxAnnualIncome && profile.annualFamilyIncome) {
        if (profile.annualFamilyIncome > s.maxAnnualIncome) return false;
      }
      if (s.minPercentage && profile.lastExamPercentage) {
        if (profile.lastExamPercentage < s.minPercentage) return false;
      }
      if (s.maxAge && profile.dateOfBirth) {
        const age =
          (Date.now() - new Date(profile.dateOfBirth).getTime()) /
          (365.25 * 24 * 60 * 60 * 1000);
        if (age > s.maxAge) return false;
      }
      return true;
    })
    .map((s) => s.id);
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const session = await auth();

  const [profile, schemes] = await Promise.all([
    session
      ? prisma.studentProfile.findUnique({ where: { userId: session.user.id } })
      : null,
    prisma.scheme.findMany({ where: { isActive: true }, orderBy: { type: "asc" } }),
  ]);

  const completeness = profileCompleteness(profile);
  const matchedIds = matchSchemes(profile, schemes);

  return (
    <div className="max-w-4xl space-y-6">
      {/* Welcome */}
      <div className="bg-primary rounded-xl p-6 text-white">
        <p className="text-sm font-medium text-white/70 mb-1">Welcome back</p>
        <h1 className="text-2xl font-bold">{session?.user.name ?? "Student"}</h1>
        <p className="text-sm text-white/80 mt-1">
          Ministry of Tribal Affairs — JAGO Scholarship Portal
        </p>
      </div>

      {/* Profile completion alert */}
      {completeness < 100 && (
        <div
          className={cn(
            "flex items-start gap-3 rounded-xl border p-4",
            completeness < 50
              ? "border-orange-200 bg-orange-50"
              : "border-blue-200 bg-blue-50"
          )}
        >
          <AlertCircle
            size={18}
            className={cn(
              "shrink-0 mt-0.5",
              completeness < 50 ? "text-orange-600" : "text-blue-600"
            )}
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">
              Profile {completeness}% complete
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Complete your profile to apply for scholarships and get better
              recommendations.
            </p>
            <div className="mt-2 h-1.5 bg-white/60 rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full",
                  completeness < 50 ? "bg-orange-500" : "bg-blue-500"
                )}
                style={{ width: `${completeness}%` }}
              />
            </div>
          </div>
          <Link
            href="/profile"
            className="text-xs font-medium text-primary hover:underline shrink-0"
          >
            Complete →
          </Link>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            href: "/schemes",
            icon: BookOpen,
            label: "Browse Schemes",
            desc: "Explore all 5 scholarship programmes",
          },
          {
            href: "/applications",
            icon: FileText,
            label: "My Applications",
            desc: "Track your application status",
          },
          {
            href: "/profile",
            icon: User,
            label: "My Profile",
            desc: "Update your personal details",
          },
        ].map(({ href, icon: Icon, label, desc }) => (
          <Link
            key={href}
            href={href}
            className="bg-white rounded-xl border border-border p-4 flex items-center gap-3 hover:shadow-sm hover:border-primary/30 transition-all group"
          >
            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Icon size={18} className="text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="text-xs text-muted-foreground truncate">{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recommended schemes */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground">
            {profile && matchedIds.length > 0
              ? "Recommended Schemes"
              : "Available Schemes"}
          </h2>
          <Link
            href="/schemes"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            See all
            <ArrowRight size={12} />
          </Link>
        </div>

        {schemes.length === 0 ? (
          <div className="bg-white rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">
            No schemes available right now.
          </div>
        ) : (
          <div className="space-y-3">
            {schemes.map((scheme) => {
              const isMatch = matchedIds.includes(scheme.id);
              const colors = TYPE_COLOR[scheme.type];
              const slug = TYPE_TO_SLUG[scheme.type] ?? scheme.type.toLowerCase();
              return (
                <div
                  key={scheme.id}
                  className={cn(
                    "bg-white rounded-xl border flex overflow-hidden transition-shadow hover:shadow-sm",
                    isMatch && profile ? "border-primary/30" : "border-border"
                  )}
                >
                  <div className={cn("w-1 shrink-0", colors?.accent)} />
                  <div className="flex-1 p-4 flex items-center gap-4 min-w-0">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span
                          className={cn(
                            "text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                            colors?.badge
                          )}
                        >
                          {TYPE_LABEL[scheme.type]}
                        </span>
                        {isMatch && profile && (
                          <span className="flex items-center gap-0.5 text-[10px] font-medium text-green-700">
                            <CheckCircle size={10} />
                            Match
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-foreground truncate">
                        {scheme.name}
                      </p>
                      {scheme.maintenanceAllowance && (
                        <p className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <IndianRupee size={10} />
                          Up to {formatCurrency(scheme.maintenanceAllowance)}/month
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/schemes/${slug}`}
                      className="shrink-0 text-xs font-medium text-primary hover:underline"
                    >
                      Details →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
