"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { TYPE_COLOR, TYPE_TO_SLUG } from "@/lib/schemes";
import { ChevronDown, ChevronUp, CheckCircle, XCircle, Search } from "lucide-react";

type Scheme = {
  id: string;
  type: string;
  name: string;
  maxAnnualIncome: number | null;
  minPercentage: number | null;
  maxAge: number | null;
  minClass: number | null;
  maxClass: number | null;
};

type Answers = {
  level: string;
  income: string;
  percentage: string;
  age: string;
};

function checkEligibility(scheme: Scheme, a: Answers): boolean {
  const income = parseFloat(a.income || "0");
  const pct = parseFloat(a.percentage || "0");
  const age = parseInt(a.age || "0");

  if (scheme.maxAnnualIncome && income > 0 && income > scheme.maxAnnualIncome)
    return false;
  if (scheme.minPercentage && pct > 0 && pct < scheme.minPercentage)
    return false;
  if (scheme.maxAge && age > 0 && age > scheme.maxAge) return false;

  if (a.level === "class9-10" && scheme.type !== "PRE_MATRIC") return false;
  if (
    a.level === "class11-grad" &&
    !["POST_MATRIC", "TOP_CLASS"].includes(scheme.type)
  )
    return false;
  if (a.level === "mphil-phd" && scheme.type !== "NFST") return false;
  if (a.level === "overseas" && scheme.type !== "NOS") return false;

  return true;
}

const fieldClass =
  "flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/50";

export function EligibilitySection({ schemes }: { schemes: Scheme[] }) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Answers>({
    level: "",
    income: "",
    percentage: "",
    age: "",
  });
  const [results, setResults] = useState<string[] | null>(null);

  function set(field: keyof Answers, value: string) {
    setAnswers((prev) => ({ ...prev, [field]: value }));
    setResults(null);
  }

  function findMatches() {
    setResults(
      schemes.filter((s) => checkEligibility(s, answers)).map((s) => s.id)
    );
  }

  return (
    <div className="bg-white rounded-xl border border-border mb-6 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/50 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <Search size={15} className="text-primary shrink-0" />
          <span className="text-sm font-semibold text-foreground">
            Check Your Eligibility
          </span>
          <span className="text-xs text-muted-foreground hidden sm:block">
            — 4 quick questions to find matching schemes
          </span>
        </div>
        {open ? (
          <ChevronUp size={16} className="text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown size={16} className="text-muted-foreground shrink-0" />
        )}
      </button>

      {open && (
        <div className="border-t border-border px-5 py-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Education Level
              </label>
              <select
                className={fieldClass}
                value={answers.level}
                onChange={(e) => set("level", e.target.value)}
              >
                <option value="">Select level</option>
                <option value="class9-10">Class 9 – 10 (Secondary)</option>
                <option value="class11-grad">Class 11 / College / University</option>
                <option value="mphil-phd">M.Phil / PhD (Research)</option>
                <option value="overseas">Masters / PhD Abroad</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Annual Family Income (₹)
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 200000"
                className={fieldClass}
                value={answers.income}
                onChange={(e) => set("income", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Last Exam Percentage
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                placeholder="e.g. 72.5"
                className={fieldClass}
                value={answers.percentage}
                onChange={(e) => set("percentage", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Your Age (years)
              </label>
              <input
                type="number"
                min="10"
                max="60"
                placeholder="e.g. 22"
                className={fieldClass}
                value={answers.age}
                onChange={(e) => set("age", e.target.value)}
              />
            </div>
          </div>

          <Button onClick={findMatches} disabled={!answers.level}>
            <Search size={14} />
            Find Matching Schemes
          </Button>

          {results !== null && (
            <div className="border-t border-border pt-4 space-y-2">
              <p className="text-sm font-medium text-foreground">
                {results.length > 0
                  ? `You may be eligible for ${results.length} scheme${results.length > 1 ? "s" : ""}:`
                  : "No schemes matched. Try adjusting your answers."}
              </p>
              {schemes.map((scheme) => {
                const eligible = results.includes(scheme.id);
                const slug =
                  TYPE_TO_SLUG[scheme.type] ?? scheme.type.toLowerCase();
                const colors = TYPE_COLOR[scheme.type];
                return (
                  <div
                    key={scheme.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg border text-sm transition-opacity",
                      eligible
                        ? "border-green-200 bg-green-50"
                        : "border-border bg-muted/20 opacity-50"
                    )}
                  >
                    {eligible ? (
                      <CheckCircle
                        size={15}
                        className="text-green-600 shrink-0"
                      />
                    ) : (
                      <XCircle
                        size={15}
                        className="text-muted-foreground shrink-0"
                      />
                    )}
                    <span
                      className={cn(
                        "flex-1 font-medium",
                        eligible ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {scheme.name}
                    </span>
                    {eligible && colors && (
                      <span
                        className={cn(
                          "text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0",
                          colors.badge
                        )}
                      >
                        Eligible
                      </span>
                    )}
                    {eligible && (
                      <Link
                        href={`/schemes/${slug}`}
                        className="text-xs text-primary hover:underline shrink-0"
                      >
                        Details →
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
