/**
 * Seed — Task 1.7
 * Run:  npx prisma db seed
 * Safe to re-run (all upserts).
 */

import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function docs(...types: string[]) {
  return JSON.stringify(types);
}

function allowances(map: Record<string, number>) {
  return JSON.stringify(map);
}

// ─── Schemes ──────────────────────────────────────────────────────────────────

const schemes = [
  {
    type: "PRE_MATRIC",
    name: "Pre-Matric Scholarship for ST Students",
    description:
      "Financial support for Scheduled Tribe students studying in Class 9 or 10, " +
      "covering maintenance allowance and study expenses for both hostellers and day scholars.",
    // Eligibility
    minClass: 9,
    maxClass: 10,
    minAge: null,
    maxAge: null,
    maxAnnualIncome: 250000,
    minPercentage: null,
    applicableGenders: null, // all
    hostellersOnly: false,
    // Benefits
    maintenanceAllowance: 1100, // ₹1,100/month (hostellers); ₹550 for day scholars handled in UI
    tuitionFee: null,
    otherAllowances: allowances({
      ad_hoc_hosteller: 1000,  // ₹1,000/year
      ad_hoc_day_scholar: 750, // ₹750/year
    }),
    // Documents
    requiredDocuments: docs(
      "AADHAAR_CARD",
      "INCOME_CERTIFICATE",
      "CASTE_CERTIFICATE",
      "DOMICILE_CERTIFICATE",
      "MARK_SHEET",
      "BANK_PASSBOOK",
      "PHOTOGRAPH"
    ),
    isActive: true,
  },
  {
    type: "POST_MATRIC",
    name: "Post-Matric Scholarship for ST Students",
    description:
      "Full-course scholarship for Scheduled Tribe students from Class 11 through " +
      "post-graduation in India. Covers tuition fees, maintenance allowance, " +
      "study tour charges, and thesis/dissertation expenses.",
    // Eligibility
    minClass: 11,
    maxClass: null,
    minAge: null,
    maxAge: null,
    maxAnnualIncome: 250000,
    minPercentage: null,
    applicableGenders: null,
    hostellersOnly: false,
    // Benefits (Group I — degree/PG professional courses)
    maintenanceAllowance: 1500, // ₹1,500/month hostellers; ₹1,200 day scholars
    tuitionFee: 10000,          // actual fee reimbursed up to course maximum
    otherAllowances: allowances({
      study_tour: 1600,
      thesis_typing: 1600,
    }),
    requiredDocuments: docs(
      "AADHAAR_CARD",
      "INCOME_CERTIFICATE",
      "CASTE_CERTIFICATE",
      "DOMICILE_CERTIFICATE",
      "MARK_SHEET",
      "ADMISSION_LETTER",
      "BANK_PASSBOOK",
      "PHOTOGRAPH"
    ),
    isActive: true,
  },
  {
    type: "TOP_CLASS",
    name: "Top Class Education Scheme for ST Students",
    description:
      "Merit-based full scholarship for Scheduled Tribe students admitted to " +
      "Government-notified top institutions (IITs, IIMs, AIIMS, NITs, etc.). " +
      "Covers complete tuition fee and a living allowance.",
    // Eligibility
    minClass: 11,
    maxClass: null,
    minAge: null,
    maxAge: null,
    maxAnnualIncome: 600000,
    minPercentage: 60.0,
    applicableGenders: null,
    hostellersOnly: false,
    // Benefits
    maintenanceAllowance: 2220, // ₹2,220/month
    tuitionFee: 150000,         // full fee reimbursed; cap varies by institution
    otherAllowances: allowances({
      books_stationery: 3000,
      computer_allowance: 45000, // one-time
    }),
    requiredDocuments: docs(
      "AADHAAR_CARD",
      "INCOME_CERTIFICATE",
      "CASTE_CERTIFICATE",
      "DOMICILE_CERTIFICATE",
      "MARK_SHEET",
      "ADMISSION_LETTER",
      "BANK_PASSBOOK",
      "PHOTOGRAPH"
    ),
    isActive: true,
  },
  {
    type: "NFST",
    name: "National Fellowship for Scheduled Tribe Students (NFST)",
    description:
      "Research fellowships for Scheduled Tribe students pursuing M.Phil or PhD " +
      "at recognised Indian universities. Provides Junior Research Fellowship (JRF) " +
      "for the first two years and Senior Research Fellowship (SRF) thereafter, " +
      "plus a research contingency grant.",
    // Eligibility
    minClass: null,
    maxClass: null,
    minAge: null,
    maxAge: null,
    maxAnnualIncome: 600000,
    minPercentage: 55.0,
    applicableGenders: null,
    hostellersOnly: false,
    // Benefits
    maintenanceAllowance: 37000, // JRF ₹37,000/month; SRF ₹42,000 (handled in UI)
    tuitionFee: null,
    otherAllowances: allowances({
      contingency_sciences: 20000,  // ₹20,000/year
      contingency_humanities: 10000, // ₹10,000/year
      srf_fellowship: 42000,
    }),
    requiredDocuments: docs(
      "AADHAAR_CARD",
      "INCOME_CERTIFICATE",
      "CASTE_CERTIFICATE",
      "DOMICILE_CERTIFICATE",
      "MARK_SHEET",
      "RESEARCH_PROPOSAL",
      "BANK_PASSBOOK",
      "PHOTOGRAPH"
    ),
    isActive: true,
  },
  {
    type: "NOS",
    name: "National Overseas Scholarship for ST Students (NOS)",
    description:
      "Highly competitive scholarship for Scheduled Tribe students to pursue " +
      "Masters or PhD programmes abroad at QS-ranked universities. Covers tuition " +
      "fees, living expenses, airfare, visa fees, and medical insurance for " +
      "the full duration of the programme.",
    // Eligibility
    minClass: null,
    maxClass: null,
    minAge: null,
    maxAge: 35,
    maxAnnualIncome: 600000,
    minPercentage: 60.0,
    applicableGenders: null,
    hostellersOnly: false,
    // Benefits (USD/GBP converted to INR estimates)
    maintenanceAllowance: 100000, // approx ₹1 lakh/month living expense
    tuitionFee: 1500000,          // full tuition, varies by university
    otherAllowances: allowances({
      airfare: 150000,
      visa_fees: 20000,
      medical_insurance: 50000,
      contingency: 30000,
    }),
    requiredDocuments: docs(
      "AADHAAR_CARD",
      "INCOME_CERTIFICATE",
      "CASTE_CERTIFICATE",
      "DOMICILE_CERTIFICATE",
      "MARK_SHEET",
      "PASSPORT",
      "VISA_COPY",
      "ACCEPTANCE_LETTER",
      "RESEARCH_PROPOSAL",
      "BANK_PASSBOOK",
      "PHOTOGRAPH"
    ),
    isActive: true,
  },
];

// ─── Admin user ───────────────────────────────────────────────────────────────

const ADMIN_EMAIL = "admin@jago.gov.in";
const ADMIN_PASSWORD = "Admin@1234";
const ADMIN_NAME = "JAGO Super Admin";

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("Seeding database…\n");

  // 1. Schemes
  for (const scheme of schemes) {
    await prisma.scheme.upsert({
      where: { type: scheme.type as any },
      update: scheme as any,
      create: scheme as any,
    });
    console.log(`  ✓ Scheme: ${scheme.name}`);
  }

  // 2. Super admin
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { name: ADMIN_NAME, role: "SUPER_ADMIN", isActive: true },
    create: {
      email: ADMIN_EMAIL,
      name: ADMIN_NAME,
      passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });
  console.log(`  ✓ Admin user: ${ADMIN_EMAIL}`);

  console.log(`
Seed complete.
─────────────────────────────
Admin login
  Email   : ${ADMIN_EMAIL}
  Password: ${ADMIN_PASSWORD}
─────────────────────────────
Change the password after first login.
`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
