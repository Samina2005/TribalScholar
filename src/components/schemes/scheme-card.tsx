import Link from "next/link";
import { cn } from "cn";
import { ArrowRight, IndianRupee, GraduationCap } from "lucide-react";
import {
  TYPE_LABEL,
  TYPE_COLOR,
  TYPE_TO_SLUG,
  formatCurrency,
} from "@/lib/schemes";

export type SchemeCardData = {
  id: string;
  type: string;
  name: string;
  description: string;
  maxAnnualIncome: number | null;
  minPercentage: number | null;
  maintenanceAllowance: number | null;
  tuitionFee: number | null;
  minClass: number | null;
  maxClass: number | null;
};

export function SchemeCard({ scheme }: { scheme: SchemeCardData }) {
  const slug = TYPE_TO_SLUG[scheme.type] ?? scheme.type.toLowerCase();
  const colors = TYPE_COLOR[scheme.type] ?? {
    badge: "bg-gray-100 text-gray-700",
    accent: "bg-gray-400",
    ring: "border-gray-200",
  };

  return (
    <div className="bg-white rounded-xl border border-border flex overflow-hidden hover:shadow-md transition-shadow">
      {/* Left accent bar */}
      <div className={cn("w-1 shrink-0", colors.accent)} />

      <div className="flex-1 p-5 flex flex-col gap-3 min-w-0">
        {/* Badge + name */}
        <div>
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium mb-1.5",
              colors.badge
            )}
          >
            {TYPE_LABEL[scheme.type] ?? scheme.type}
          </span>
          <h3 className="text-sm font-semibold text-foreground leading-snug">
            {scheme.name}
          </h3>
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {scheme.description}
        </p>

        {/* Key stats */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {scheme.maxAnnualIncome && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <IndianRupee size={11} className="text-primary/60 shrink-0" />
              Income limit: ₹{(scheme.maxAnnualIncome / 100000).toFixed(1)}L/yr
            </div>
          )}
          {scheme.minPercentage && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <GraduationCap size={11} className="text-primary/60 shrink-0" />
              Min. {scheme.minPercentage}%
            </div>
          )}
          {scheme.maintenanceAllowance && (
            <div className="flex items-center gap-1 text-xs font-medium text-green-700">
              <IndianRupee size={11} className="shrink-0" />
              Up to {formatCurrency(scheme.maintenanceAllowance)}/month + more
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-auto pt-3 border-t border-border">
          <Link
            href={`/schemes/${slug}`}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View Details
            <ArrowRight size={12} />
          </Link>
          <Link
            href={`/apply/${slug}`}
            className="ml-auto text-xs font-medium bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:bg-primary/80 transition-colors"
          >
            Apply Now
          </Link>
        </div>
      </div>
    </div>
  );
}
