"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Upload, Trash2, FileText, Loader2, AlertCircle } from "lucide-react";
import { cn } from "cn";
import { DOC_LABELS } from "@/lib/schemes";

type SchemeType = "PRE_MATRIC" | "POST_MATRIC" | "TOP_CLASS" | "NFST" | "NOS";

type Scheme = {
  id: string;
  type: SchemeType;
  name: string;
  requiredDocuments: string; // JSON array of DocumentType keys
};

type Profile = {
  currentInstitution?: string | null;
  courseName?: string | null;
  courseYear?: number | null;
  annualFamilyIncome?: number | null;
} | null;

type Document = {
  id: string;
  type: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
};

type ExistingApplication = {
  id: string;
  institution?: string | null;
  courseName?: string | null;
  courseYear?: number | null;
  annualIncome?: number | null;
  countryOfStudy?: string | null;
  universityAbroad?: string | null;
  researchTopic?: string | null;
  supervisorName?: string | null;
  documents?: { documentId: string; document: Document }[];
} | null;

type Props = {
  scheme: Scheme;
  profile: Profile;
  existingApplication: ExistingApplication;
  documentLibrary: Document[];
};

type FormData = {
  institution: string;
  courseName: string;
  courseYear: string;
  annualIncome: string;
  researchTopic: string;
  supervisorName: string;
  countryOfStudy: string;
  universityAbroad: string;
};

const STEPS = ["Academic Details", "Scheme Details", "Documents", "Review & Submit"];
const SCHEME_SPECIFIC: SchemeType[] = ["NFST", "NOS"];

function fmtBytes(b: number) {
  if (b >= 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(b / 1024)} KB`;
}

export default function ApplicationForm({
  scheme,
  profile,
  existingApplication,
  documentLibrary: initialLibrary,
}: Props) {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [applicationId, setApplicationId] = useState<string | null>(
    existingApplication?.id ?? null
  );

  const [form, setForm] = useState<FormData>({
    institution: existingApplication?.institution ?? profile?.currentInstitution ?? "",
    courseName: existingApplication?.courseName ?? profile?.courseName ?? "",
    courseYear: String(existingApplication?.courseYear ?? profile?.courseYear ?? ""),
    annualIncome: String(existingApplication?.annualIncome ?? profile?.annualFamilyIncome ?? ""),
    researchTopic: existingApplication?.researchTopic ?? "",
    supervisorName: existingApplication?.supervisorName ?? "",
    countryOfStudy: existingApplication?.countryOfStudy ?? "",
    universityAbroad: existingApplication?.universityAbroad ?? "",
  });

  const [library, setLibrary] = useState<Document[]>(initialLibrary);
  const [attached, setAttached] = useState<Set<string>>(
    new Set(existingApplication?.documents?.map((d) => d.documentId) ?? [])
  );

  const [uploadingType, setUploadingType] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const requiredDocs: string[] = JSON.parse(scheme.requiredDocuments);
  const hasSchemeSpecific = SCHEME_SPECIFIC.includes(scheme.type);

  function set(field: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function saveDraft(): Promise<string | null> {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        schemeId: scheme.id,
        institution: form.institution || null,
        courseName: form.courseName || null,
        courseYear: form.courseYear ? Number(form.courseYear) : null,
        annualIncome: form.annualIncome ? Number(form.annualIncome) : null,
        researchTopic: form.researchTopic || null,
        supervisorName: form.supervisorName || null,
        countryOfStudy: form.countryOfStudy || null,
        universityAbroad: form.universityAbroad || null,
      };

      let res: Response;
      if (applicationId) {
        res = await fetch(`/api/applications/${applicationId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to save draft");
      }

      const app = await res.json();
      setApplicationId(app.id);
      return app.id;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save draft");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function goNext() {
    const id = await saveDraft();
    if (!id) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function goBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !uploadingType) return;

    setUploading(true);
    setUploadError(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", uploadingType);

      const res = await fetch("/api/documents", { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Upload failed");

      setLibrary((prev) => [data, ...prev]);

      if (applicationId) {
        const linkRes = await fetch(`/api/applications/${applicationId}/documents`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ documentId: data.id }),
        });
        if (linkRes.ok) {
          setAttached((prev) => { const n = new Set(prev); n.add(data.id); return n; });
        }
      }
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      setUploadingType("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function toggleAttach(docId: string) {
    if (!applicationId) return;

    if (attached.has(docId)) {
      await fetch(`/api/applications/${applicationId}/documents`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: docId }),
      });
      setAttached((prev) => {
        const next = new Set(prev);
        next.delete(docId);
        return next;
      });
    } else {
      const res = await fetch(`/api/applications/${applicationId}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: docId }),
      });
      if (res.ok) {
        setAttached((prev) => { const n = new Set(prev); n.add(docId); return n; });
      }
    }
  }

  async function handleSubmit() {
    if (!applicationId) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/applications/${applicationId}/submit`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Submission failed");
      }
      const app = await res.json();
      router.push(`/applications/${app.id}?submitted=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  // ─── Step renders ───────────────────────────────────────────────────────────

  function renderStep0() {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Confirm your academic details. These are pre-filled from your profile — update if anything has changed.
        </p>
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs font-medium text-foreground">Institution / School / College</span>
            <input
              className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={form.institution}
              onChange={(e) => set("institution", e.target.value)}
              placeholder="e.g. Delhi University"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-foreground">Course / Programme Name</span>
            <input
              className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={form.courseName}
              onChange={(e) => set("courseName", e.target.value)}
              placeholder="e.g. B.Sc. Computer Science"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-foreground">Current Year / Semester</span>
            <input
              type="number"
              min={1}
              max={10}
              className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={form.courseYear}
              onChange={(e) => set("courseYear", e.target.value)}
              placeholder="e.g. 2"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-foreground">Annual Family Income (₹)</span>
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={form.annualIncome}
              onChange={(e) => set("annualIncome", e.target.value)}
              placeholder="e.g. 250000"
            />
          </label>
        </div>
      </div>
    );
  }

  function renderStep1() {
    if (!hasSchemeSpecific) {
      return (
        <div className="rounded-xl border border-border bg-white p-6 text-center">
          <CheckCircle size={32} className="text-green-500 mx-auto mb-3" />
          <p className="text-sm font-medium text-foreground">No additional details required</p>
          <p className="text-xs text-muted-foreground mt-1">
            The {scheme.name} scheme does not require any scheme-specific information beyond your academic details.
          </p>
        </div>
      );
    }

    if (scheme.type === "NFST") {
      return (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Provide details about your research fellowship application.
          </p>
          <label className="block">
            <span className="text-xs font-medium text-foreground">Research Topic</span>
            <textarea
              rows={3}
              className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              value={form.researchTopic}
              onChange={(e) => set("researchTopic", e.target.value)}
              placeholder="Briefly describe your research topic or area of study"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-foreground">Supervisor Name</span>
            <input
              className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={form.supervisorName}
              onChange={(e) => set("supervisorName", e.target.value)}
              placeholder="Name of your research supervisor"
            />
          </label>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Provide details about your overseas study programme.
        </p>
        <label className="block">
          <span className="text-xs font-medium text-foreground">Country of Study</span>
          <input
            className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            value={form.countryOfStudy}
            onChange={(e) => set("countryOfStudy", e.target.value)}
            placeholder="e.g. United Kingdom"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-foreground">University / Institution Abroad</span>
          <input
            className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            value={form.universityAbroad}
            onChange={(e) => set("universityAbroad", e.target.value)}
            placeholder="e.g. University of Oxford"
          />
        </label>
      </div>
    );
  }

  function renderStep2() {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Upload and attach the required documents. Files must be PDF, JPG, or PNG and under 5 MB each.
        </p>

        {/* Required documents checklist */}
        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-xs font-semibold text-foreground mb-3">Required for this scheme</p>
          <ul className="space-y-1.5">
            {requiredDocs.map((docType) => {
              const hasDoc = library.some((d) => d.type === docType && attached.has(d.id));
              return (
                <li key={docType} className="flex items-center gap-2 text-sm">
                  <CheckCircle
                    size={14}
                    className={cn(hasDoc ? "text-green-500" : "text-muted-foreground/40")}
                  />
                  <span className={cn(hasDoc ? "text-foreground" : "text-muted-foreground")}>
                    {DOC_LABELS[docType] ?? docType}
                  </span>
                  {!hasDoc && (
                    <button
                      type="button"
                      className="ml-auto text-[11px] font-medium text-primary hover:underline"
                      onClick={() => {
                        setUploadingType(docType);
                        fileInputRef.current?.click();
                      }}
                    >
                      Upload
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={handleFileUpload}
        />

        {uploading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 size={14} className="animate-spin" />
            Uploading...
          </div>
        )}

        {uploadError && (
          <p className="text-sm text-red-600">{uploadError}</p>
        )}

        {/* Document library */}
        {library.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-foreground mb-2">Your Document Library</p>
            <div className="space-y-2">
              {library.map((doc) => (
                <div
                  key={doc.id}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors",
                    attached.has(doc.id)
                      ? "border-primary/40 bg-primary/5"
                      : "border-border bg-white"
                  )}
                >
                  <FileText size={16} className="text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{doc.fileName}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {DOC_LABELS[doc.type] ?? doc.type} · {fmtBytes(doc.fileSize)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleAttach(doc.id)}
                    className={cn(
                      "shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                      attached.has(doc.id)
                        ? "bg-primary/10 text-primary hover:bg-primary/20"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                  >
                    {attached.has(doc.id) ? "Attached ✓" : "Attach"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {library.length === 0 && (
          <div className="rounded-xl border border-dashed border-border bg-white p-6 text-center">
            <Upload size={24} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              No documents yet. Use the Upload buttons above to add required documents.
            </p>
          </div>
        )}
      </div>
    );
  }

  function renderStep3() {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-white divide-y divide-border">
          <div className="px-4 py-3">
            <p className="text-xs text-muted-foreground">Scheme</p>
            <p className="text-sm font-medium mt-0.5">{scheme.name}</p>
          </div>
          <div className="px-4 py-3">
            <p className="text-xs text-muted-foreground">Institution</p>
            <p className="text-sm font-medium mt-0.5">{form.institution || "—"}</p>
          </div>
          <div className="px-4 py-3">
            <p className="text-xs text-muted-foreground">Course</p>
            <p className="text-sm font-medium mt-0.5">
              {form.courseName || "—"}
              {form.courseYear ? ` (Year ${form.courseYear})` : ""}
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="text-xs text-muted-foreground">Annual Family Income</p>
            <p className="text-sm font-medium mt-0.5">
              {form.annualIncome ? `₹${Number(form.annualIncome).toLocaleString("en-IN")}` : "—"}
            </p>
          </div>

          {scheme.type === "NFST" && (
            <>
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Research Topic</p>
                <p className="text-sm font-medium mt-0.5">{form.researchTopic || "—"}</p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Supervisor</p>
                <p className="text-sm font-medium mt-0.5">{form.supervisorName || "—"}</p>
              </div>
            </>
          )}

          {scheme.type === "NOS" && (
            <>
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Country of Study</p>
                <p className="text-sm font-medium mt-0.5">{form.countryOfStudy || "—"}</p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">University Abroad</p>
                <p className="text-sm font-medium mt-0.5">{form.universityAbroad || "—"}</p>
              </div>
            </>
          )}

          <div className="px-4 py-3">
            <p className="text-xs text-muted-foreground">Documents Attached</p>
            <p className="text-sm font-medium mt-0.5">{attached.size} document(s)</p>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          By submitting, you declare that all information provided is true and accurate. False declarations may lead to cancellation of scholarship.
        </div>
      </div>
    );
  }

  const stepContent = [renderStep0, renderStep1, renderStep2, renderStep3];

  return (
    <div className="max-w-xl">
      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-6">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold shrink-0",
                i < step
                  ? "bg-primary text-primary-foreground"
                  : i === step
                  ? "bg-primary/20 text-primary ring-2 ring-primary/40"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {i < step ? <CheckCircle size={14} /> : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn("flex-1 h-0.5 mx-1", i < step ? "bg-primary" : "bg-border")} />
            )}
          </div>
        ))}
      </div>

      {/* Step label */}
      <h2 className="text-base font-semibold text-foreground mb-4">{STEPS[step]}</h2>

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 mb-4">
          <AlertCircle size={14} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Step content */}
      {stepContent[step]()}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 0 || saving}
          className="rounded-lg border border-border bg-white px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-40"
        >
          Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={goNext}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saving ? "Saving…" : "Save & Continue"}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors disabled:opacity-60"
          >
            {submitting && <Loader2 size={14} className="animate-spin" />}
            {submitting ? "Submitting…" : "Submit Application"}
          </button>
        )}
      </div>
    </div>
  );
}
