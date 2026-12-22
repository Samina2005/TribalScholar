export const SLUG_TO_TYPE: Record<string, string> = {
  "pre-matric": "PRE_MATRIC",
  "post-matric": "POST_MATRIC",
  "top-class": "TOP_CLASS",
  nfst: "NFST",
  nos: "NOS",
};

export const TYPE_TO_SLUG: Record<string, string> = {
  PRE_MATRIC: "pre-matric",
  POST_MATRIC: "post-matric",
  TOP_CLASS: "top-class",
  NFST: "nfst",
  NOS: "nos",
};

export const TYPE_LABEL: Record<string, string> = {
  PRE_MATRIC: "Pre-Matric (Class 9–10)",
  POST_MATRIC: "Post-Matric (Class 11+)",
  TOP_CLASS: "Top Class Education",
  NFST: "National Fellowship (NFST)",
  NOS: "National Overseas Scholarship",
};

export const TYPE_COLOR: Record<
  string,
  { badge: string; accent: string; ring: string }
> = {
  PRE_MATRIC: {
    badge: "bg-blue-100 text-blue-700",
    accent: "bg-blue-500",
    ring: "border-blue-200",
  },
  POST_MATRIC: {
    badge: "bg-indigo-100 text-indigo-700",
    accent: "bg-indigo-500",
    ring: "border-indigo-200",
  },
  TOP_CLASS: {
    badge: "bg-purple-100 text-purple-700",
    accent: "bg-purple-500",
    ring: "border-purple-200",
  },
  NFST: {
    badge: "bg-green-100 text-green-700",
    accent: "bg-green-500",
    ring: "border-green-200",
  },
  NOS: {
    badge: "bg-orange-100 text-orange-700",
    accent: "bg-orange-500",
    ring: "border-orange-200",
  },
};

export const DOC_LABELS: Record<string, string> = {
  AADHAAR_CARD: "Aadhaar Card",
  INCOME_CERTIFICATE: "Income Certificate",
  CASTE_CERTIFICATE: "Caste / Tribe Certificate",
  DOMICILE_CERTIFICATE: "Domicile Certificate",
  MARK_SHEET: "Mark Sheet / Transcripts",
  ADMISSION_LETTER: "Admission / Bonafide Letter",
  BANK_PASSBOOK: "Bank Passbook",
  PASSPORT: "Passport",
  VISA_COPY: "Visa Copy",
  RESEARCH_PROPOSAL: "Research Proposal",
  ACCEPTANCE_LETTER: "Acceptance Letter (from University)",
  PHOTOGRAPH: "Passport-size Photograph",
  OTHER: "Other Documents",
};

export function formatCurrency(amount: number | null | undefined): string {
  if (!amount) return "—";
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount.toLocaleString("en-IN")}`;
}
