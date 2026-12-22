"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INDIAN_STATES } from "@/lib/constants";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Pencil,
  User,
  MapPin,
  Landmark,
  IndianRupee,
  GraduationCap,
  CreditCard,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type ProfileData = {
  id?: string;
  userId?: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  disability?: string | null;
  disabilityPercentage?: number | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  pincode?: string | null;
  category?: string | null;
  casteCategory?: string | null;
  casteCertNumber?: string | null;
  annualFamilyIncome?: number | null;
  incomeCertNumber?: string | null;
  currentInstitution?: string | null;
  courseName?: string | null;
  courseYear?: number | null;
  boardUniversity?: string | null;
  lastExamPercentage?: number | null;
  hosteller?: boolean | null;
  bankName?: string | null;
  bankAccountNumber?: string | null;
  ifscCode?: string | null;
  bankBranchName?: string | null;
};

type FormData = {
  dateOfBirth: string;
  gender: string;
  disability: string;
  disabilityPercentage: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  category: string;
  casteCategory: string;
  casteCertNumber: string;
  annualFamilyIncome: string;
  incomeCertNumber: string;
  currentInstitution: string;
  courseName: string;
  courseYear: string;
  boardUniversity: string;
  lastExamPercentage: string;
  hosteller: boolean;
  bankName: string;
  bankAccountNumber: string;
  ifscCode: string;
  bankBranchName: string;
};

function profileToForm(p: ProfileData | null): FormData {
  return {
    dateOfBirth: p?.dateOfBirth ? p.dateOfBirth.slice(0, 10) : "",
    gender: p?.gender ?? "",
    disability: p?.disability ?? "NONE",
    disabilityPercentage: p?.disabilityPercentage?.toString() ?? "",
    addressLine1: p?.addressLine1 ?? "",
    addressLine2: p?.addressLine2 ?? "",
    city: p?.city ?? "",
    district: p?.district ?? "",
    state: p?.state ?? "",
    pincode: p?.pincode ?? "",
    category: p?.category ?? "ST",
    casteCategory: p?.casteCategory ?? "",
    casteCertNumber: p?.casteCertNumber ?? "",
    annualFamilyIncome: p?.annualFamilyIncome?.toString() ?? "",
    incomeCertNumber: p?.incomeCertNumber ?? "",
    currentInstitution: p?.currentInstitution ?? "",
    courseName: p?.courseName ?? "",
    courseYear: p?.courseYear?.toString() ?? "",
    boardUniversity: p?.boardUniversity ?? "",
    lastExamPercentage: p?.lastExamPercentage?.toString() ?? "",
    hosteller: p?.hosteller ?? false,
    bankName: p?.bankName ?? "",
    bankAccountNumber: p?.bankAccountNumber ?? "",
    ifscCode: p?.ifscCode ?? "",
    bankBranchName: p?.bankBranchName ?? "",
  };
}

function isProfileSetUp(p: ProfileData | null): boolean {
  return !!(p?.dateOfBirth || p?.currentInstitution || p?.addressLine1);
}

// ─── Shared styles ───────────────────────────────────────────────────────────

const selectClass =
  "flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

function FL({
  children,
  optional,
}: {
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <Label className="text-sm font-medium">
      {children}
      {optional && (
        <span className="ml-1 font-normal text-muted-foreground">(optional)</span>
      )}
    </Label>
  );
}

// ─── Wizard ──────────────────────────────────────────────────────────────────

const STEPS = [
  "Personal",
  "Address",
  "Category",
  "Income",
  "Academic",
  "Bank Details",
];

function Wizard({
  initial,
  onDone,
}: {
  initial: FormData;
  onDone: () => void;
}) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof FormData>(field: K, value: FormData[K]) {
    setData((prev) => ({ ...prev, [field]: value }));
  }

  async function submit() {
    setSubmitting(true);
    setError(null);

    const payload = {
      ...data,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString() : null,
      disabilityPercentage: data.disabilityPercentage
        ? parseInt(data.disabilityPercentage)
        : null,
      annualFamilyIncome: data.annualFamilyIncome
        ? parseFloat(data.annualFamilyIncome)
        : null,
      courseYear: data.courseYear ? parseInt(data.courseYear) : null,
      lastExamPercentage: data.lastExamPercentage
        ? parseFloat(data.lastExamPercentage)
        : null,
    };

    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);

    if (!res.ok) {
      setError("Failed to save profile. Please try again.");
      return;
    }

    onDone();
  }

  const isLast = step === STEPS.length - 1;

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden max-w-xl mx-auto">
      {/* Header */}
      <div className="bg-primary/5 border-b border-border px-6 py-4">
        <h2 className="text-base font-semibold text-foreground">
          Complete Your Profile
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Step {step + 1} of {STEPS.length}: <strong>{STEPS[step]}</strong>
        </p>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-muted">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      {/* Step fields */}
      <div className="p-6 space-y-4">
        {step === 0 && (
          <>
            <div className="space-y-1.5">
              <FL>Date of Birth</FL>
              <Input
                type="date"
                value={data.dateOfBirth}
                onChange={(e) => set("dateOfBirth", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <FL>Gender</FL>
              <select
                className={selectClass}
                value={data.gender}
                onChange={(e) => set("gender", e.target.value)}
              >
                <option value="">Select gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <FL>Disability</FL>
              <select
                className={selectClass}
                value={data.disability}
                onChange={(e) => set("disability", e.target.value)}
              >
                <option value="NONE">None</option>
                <option value="VISUAL">Visual</option>
                <option value="HEARING">Hearing</option>
                <option value="LOCOMOTOR">Locomotor</option>
                <option value="INTELLECTUAL">Intellectual</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            {data.disability !== "NONE" && (
              <div className="space-y-1.5">
                <FL>Disability Percentage</FL>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="e.g. 40"
                  value={data.disabilityPercentage}
                  onChange={(e) => set("disabilityPercentage", e.target.value)}
                />
              </div>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <div className="space-y-1.5">
              <FL>Address Line 1</FL>
              <Input
                placeholder="House no., street name"
                value={data.addressLine1}
                onChange={(e) => set("addressLine1", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <FL optional>Address Line 2</FL>
              <Input
                placeholder="Locality, landmark"
                value={data.addressLine2}
                onChange={(e) => set("addressLine2", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <FL>City</FL>
                <Input
                  placeholder="City"
                  value={data.city}
                  onChange={(e) => set("city", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <FL>District</FL>
                <Input
                  placeholder="District"
                  value={data.district}
                  onChange={(e) => set("district", e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <FL>State</FL>
                <select
                  className={selectClass}
                  value={data.state}
                  onChange={(e) => set("state", e.target.value)}
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <FL>Pincode</FL>
                <Input
                  placeholder="6-digit pincode"
                  maxLength={6}
                  value={data.pincode}
                  onChange={(e) => set("pincode", e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="rounded-lg bg-primary/5 border border-primary/20 px-3 py-2 text-sm text-primary">
              All applicants must belong to Scheduled Tribes (ST) to be eligible for these schemes.
            </div>
            <div className="space-y-1.5">
              <FL>Category</FL>
              <Input
                placeholder="e.g. ST"
                value={data.category}
                onChange={(e) => set("category", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <FL>Caste / Sub-caste</FL>
              <Input
                placeholder="Enter your caste or sub-caste"
                value={data.casteCategory}
                onChange={(e) => set("casteCategory", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <FL>Caste Certificate Number</FL>
              <Input
                placeholder="Certificate number"
                value={data.casteCertNumber}
                onChange={(e) => set("casteCertNumber", e.target.value)}
              />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="space-y-1.5">
              <FL>Annual Family Income (₹)</FL>
              <Input
                type="number"
                min="0"
                placeholder="e.g. 250000"
                value={data.annualFamilyIncome}
                onChange={(e) => set("annualFamilyIncome", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <FL>Income Certificate Number</FL>
              <Input
                placeholder="Certificate number"
                value={data.incomeCertNumber}
                onChange={(e) => set("incomeCertNumber", e.target.value)}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Most schemes require annual family income below ₹2,50,000. Income
              certificates must be issued by a competent authority.
            </p>
          </>
        )}

        {step === 4 && (
          <>
            <div className="space-y-1.5">
              <FL>Current Institution</FL>
              <Input
                placeholder="School / College / University name"
                value={data.currentInstitution}
                onChange={(e) => set("currentInstitution", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <FL>Course / Class</FL>
              <Input
                placeholder="e.g. B.Tech CSE, Class 10"
                value={data.courseName}
                onChange={(e) => set("courseName", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <FL>Current Year</FL>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  placeholder="Year of study"
                  value={data.courseYear}
                  onChange={(e) => set("courseYear", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <FL>Last Exam %</FL>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="e.g. 75.5"
                  value={data.lastExamPercentage}
                  onChange={(e) => set("lastExamPercentage", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <FL>Board / University</FL>
              <Input
                placeholder="e.g. CBSE, Mumbai University"
                value={data.boardUniversity}
                onChange={(e) => set("boardUniversity", e.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="size-4 rounded border-input accent-primary"
                checked={data.hosteller}
                onChange={(e) => set("hosteller", e.target.checked)}
              />
              <span className="text-sm font-medium">
                I am a hosteller (staying in hostel)
              </span>
            </label>
          </>
        )}

        {step === 5 && (
          <>
            <p className="text-sm text-muted-foreground">
              Bank details are required for scholarship disbursement directly to
              your account.
            </p>
            <div className="space-y-1.5">
              <FL>Bank Name</FL>
              <Input
                placeholder="e.g. State Bank of India"
                value={data.bankName}
                onChange={(e) => set("bankName", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <FL>Account Number</FL>
              <Input
                placeholder="Bank account number"
                value={data.bankAccountNumber}
                onChange={(e) => set("bankAccountNumber", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <FL>IFSC Code</FL>
                <Input
                  placeholder="e.g. SBIN0001234"
                  value={data.ifscCode}
                  onChange={(e) => set("ifscCode", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <FL>Branch Name</FL>
                <Input
                  placeholder="Branch name"
                  value={data.bankBranchName}
                  onChange={(e) => set("bankBranchName", e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        {error && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}
      </div>

      {/* Footer nav */}
      <div className="border-t border-border px-6 py-4 flex items-center justify-between">
        <Button variant="outline" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
          <ChevronLeft size={16} />
          Back
        </Button>

        <div className="flex gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={cn(
                "size-2 rounded-full transition-colors",
                i === step
                  ? "bg-primary"
                  : i < step
                  ? "bg-primary/40"
                  : "bg-muted-foreground/20"
              )}
            />
          ))}
        </div>

        {isLast ? (
          <Button onClick={submit} disabled={submitting}>
            {submitting ? (
              "Saving…"
            ) : (
              <>
                <Check size={16} />
                Save Profile
              </>
            )}
          </Button>
        ) : (
          <Button onClick={() => setStep((s) => s + 1)}>
            Next
            <ChevronRight size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}

// ─── Profile view ─────────────────────────────────────────────────────────────

function dash(v: string | number | null | undefined) {
  return v != null && v !== "" ? String(v) : "—";
}

function formatCurrency(v: number | null | undefined) {
  if (!v) return "—";
  return `₹${v.toLocaleString("en-IN")}`;
}

function formatDate(v: string | null | undefined) {
  if (!v) return "—";
  return new Date(v).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function Section({
  icon: Icon,
  title,
  rows,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  rows: { label: string; value: string }[];
}) {
  return (
    <div className="bg-white rounded-xl border border-border p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 rounded-lg bg-primary/10">
          <Icon className="size-4 text-primary" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {rows.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground mb-0.5">{label}</dt>
            <dd className="text-sm font-medium text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ProfileView({
  profile,
  userName,
  onEdit,
}: {
  profile: ProfileData;
  userName: string;
  onEdit: () => void;
}) {
  return (
    <div className="space-y-4 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">{userName}</h1>
          <p className="text-sm text-muted-foreground">Student Profile</p>
        </div>
        <Button variant="outline" size="sm" onClick={onEdit}>
          <Pencil size={14} />
          Edit Profile
        </Button>
      </div>

      <Section
        icon={User}
        title="Personal Information"
        rows={[
          { label: "Date of Birth", value: formatDate(profile.dateOfBirth) },
          { label: "Gender", value: dash(profile.gender?.replace(/_/g, " ")) },
          { label: "Disability", value: dash(profile.disability?.replace(/_/g, " ")) },
          {
            label: "Disability %",
            value: profile.disability !== "NONE" ? dash(profile.disabilityPercentage) : "N/A",
          },
        ]}
      />

      <Section
        icon={MapPin}
        title="Address"
        rows={[
          { label: "Line 1", value: dash(profile.addressLine1) },
          { label: "Line 2", value: dash(profile.addressLine2) },
          { label: "City", value: dash(profile.city) },
          { label: "District", value: dash(profile.district) },
          { label: "State", value: dash(profile.state) },
          { label: "Pincode", value: dash(profile.pincode) },
        ]}
      />

      <Section
        icon={Landmark}
        title="Category & Caste Details"
        rows={[
          { label: "Category", value: dash(profile.category) },
          { label: "Caste / Sub-caste", value: dash(profile.casteCategory) },
          { label: "Caste Certificate No.", value: dash(profile.casteCertNumber) },
        ]}
      />

      <Section
        icon={IndianRupee}
        title="Income Details"
        rows={[
          {
            label: "Annual Family Income",
            value: formatCurrency(profile.annualFamilyIncome),
          },
          {
            label: "Income Certificate No.",
            value: dash(profile.incomeCertNumber),
          },
        ]}
      />

      <Section
        icon={GraduationCap}
        title="Academic Details"
        rows={[
          { label: "Institution", value: dash(profile.currentInstitution) },
          { label: "Course / Class", value: dash(profile.courseName) },
          { label: "Current Year", value: dash(profile.courseYear) },
          { label: "Board / University", value: dash(profile.boardUniversity) },
          {
            label: "Last Exam %",
            value: profile.lastExamPercentage
              ? `${profile.lastExamPercentage}%`
              : "—",
          },
          { label: "Hosteller", value: profile.hosteller ? "Yes" : "No" },
        ]}
      />

      <Section
        icon={CreditCard}
        title="Bank Details"
        rows={[
          { label: "Bank Name", value: dash(profile.bankName) },
          {
            label: "Account Number",
            value: profile.bankAccountNumber
              ? `••••${profile.bankAccountNumber.slice(-4)}`
              : "—",
          },
          { label: "IFSC Code", value: dash(profile.ifscCode) },
          { label: "Branch", value: dash(profile.bankBranchName) },
        ]}
      />
    </div>
  );
}

// ─── Main export ─────────────────────────────────────────────────────────────

export function ProfileClient({
  profile,
  userName,
}: {
  profile: ProfileData | null;
  userName: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"view" | "wizard">(
    isProfileSetUp(profile) ? "view" : "wizard"
  );

  function handleDone() {
    router.refresh();
    setMode("view");
  }

  if (mode === "wizard") {
    return (
      <div>
        {isProfileSetUp(profile) && (
          <div className="mb-4 max-w-xl mx-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMode("view")}
            >
              <ChevronLeft size={14} />
              Back to profile
            </Button>
          </div>
        )}
        <Wizard initial={profileToForm(profile)} onDone={handleDone} />
      </div>
    );
  }

  return (
    <ProfileView
      profile={profile!}
      userName={userName}
      onEdit={() => setMode("wizard")}
    />
  );
}
