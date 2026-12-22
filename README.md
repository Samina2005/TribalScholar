# JAGO — Tribal Scholarship Management Platform

> **SIH Problem Statement | Unified Portal for Ministry of Tribal Affairs Scholarship Schemes**

---

## Problem Statement Summary

India's Ministry of Tribal Affairs administers five major scholarship schemes for Scheduled Tribe students:

| Scheme | Level | Coverage |
|---|---|---|
| Pre-Matric Scholarship | Class 9–10 | Hostellers & day scholars |
| Post-Matric Scholarship | Class 11+ / College | Full course coverage |
| Top Class Scholarship | Govt-notified elite institutions | Merit-based full support |
| National Fellowship (NFST) | M.Phil / PhD | Research fellowships |
| National Overseas Scholarship (NOS) | Masters / PhD abroad | Full international study support |

**Pain points**: Fragmented portals, manual verification, lack of real-time tracking, no multilingual support, poor mobile experience, delayed disbursements, students unaware of eligible schemes.

---

## Objectives

1. Single unified portal for all five schemes with common student login
2. AI-powered JAGO chatbot for scheme discovery, eligibility check, and assistance
3. Digital document upload and verification workflow
4. Real-time application status tracking with SMS/email notifications
5. Admin dashboard for state/district officials to manage and sanction applications
6. Fraud detection via API-based verification (Aadhaar, income, caste certificate)
7. Analytics and fund disbursement tracking
8. Mobile-first, multilingual (Hindi + English at minimum)

---

## Key Features

- **Unified Dashboard**: All five schemes in one portal
- **Eligibility Wizard**: Answer a few questions → see eligible schemes
- **JAGO Chatbot**: Claude AI-powered contextual assistant
- **Document Manager**: Upload once, reuse across applications
- **Status Tracker**: Real-time stage-by-stage updates
- **Admin Workflow**: Verification → Sanction → Disbursement pipeline
- **Notifications**: Email + In-app alerts at each stage
- **Analytics**: Application volumes, approval rates, disbursement stats

---

## Recommended Technology Stack

> **This is a greenfield project. Stack selected for SIH demo completeness, development speed, and mobile-first requirements.**

| Layer | Technology | Reason |
|---|---|---|
| Framework | Next.js 14 (App Router, TypeScript) | SSR for SEO, API routes, full-stack in one repo |
| Database | PostgreSQL (via Neon or Railway) | Relational for complex scholarship data |
| ORM | Prisma 6 | Type-safe queries, easy migrations |
| Auth | NextAuth v5 (Credentials + OTP) | Multi-role: Student / State Admin / District Admin / Super Admin |
| UI | Tailwind CSS v3 + shadcn/ui | Rapid, accessible, mobile-first components |
| AI Chatbot | Anthropic Claude API (claude-haiku-4-5) | JAGO chatbot — fast, cheap, context-aware |
| File Storage | Cloudinary (or local `/public/uploads` for dev) | Document upload |
| Email | Nodemailer / Resend | Notifications |
| Deployment | Vercel (frontend) + Neon (DB) | Free tier, fast CI/CD |
| Language | TypeScript throughout | Type safety for complex multi-scheme data |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│  Next.js App Router (SSR + Client Components)               │
│  Tailwind CSS + shadcn/ui — Mobile-first                    │
│  JAGO Chatbot Widget (floating, all pages)                  │
└──────────────────────┬──────────────────────────────────────┘
                       │  HTTP / fetch
┌──────────────────────▼──────────────────────────────────────┐
│                      API LAYER (Next.js)                     │
│  /api/auth        — NextAuth sessions                       │
│  /api/students    — Student CRUD                            │
│  /api/schemes     — Scholarship scheme data                 │
│  /api/applications— Application lifecycle                   │
│  /api/documents   — Upload + verify                         │
│  /api/admin       — Admin actions (sanction, disburse)      │
│  /api/chat        — JAGO chatbot (Anthropic)                │
│  /api/notify      — Trigger email/in-app notifications      │
│  /api/verify      — Mock gov API verification               │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    DATABASE LAYER                            │
│  PostgreSQL via Prisma                                      │
│  Models: User, StudentProfile, Scheme, Application,         │
│          Document, Verification, Sanction, Disbursement,    │
│          Notification, ReengagementQueue                    │
└─────────────────────────────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                  EXTERNAL SERVICES                           │
│  Anthropic API  — JAGO chatbot                              │
│  Cloudinary     — Document storage                          │
│  Resend/SMTP    — Email notifications                       │
│  Mock Gov APIs  — Aadhaar / Income / Caste cert verify      │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Folder Structure (Planned)

```
S-Prob/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/             # Login / Register pages
│   │   ├── (student)/          # Student portal routes
│   │   │   ├── dashboard/
│   │   │   ├── schemes/
│   │   │   ├── apply/[schemeId]/
│   │   │   ├── applications/
│   │   │   └── profile/
│   │   ├── (admin)/            # Admin portal routes
│   │   │   ├── dashboard/
│   │   │   ├── applications/
│   │   │   ├── users/
│   │   │   └── reports/
│   │   └── api/                # API route handlers
│   ├── components/
│   │   ├── ui/                 # shadcn/ui base components
│   │   ├── chat/               # JAGO chatbot widget
│   │   ├── schemes/            # Scheme cards, eligibility wizard
│   │   ├── applications/       # Application forms, status tracker
│   │   ├── documents/          # Upload, preview components
│   │   └── admin/              # Admin-specific components
│   ├── lib/
│   │   ├── prisma.ts           # Prisma client singleton
│   │   ├── auth.ts             # NextAuth config
│   │   ├── anthropic.ts        # Claude API client
│   │   ├── email.ts            # Email utility
│   │   ├── verify.ts           # Mock gov API calls
│   │   └── utils.ts            # Shared utilities
│   └── types/                  # Shared TypeScript types
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── public/
│   └── uploads/                # Dev document storage
├── scripts/
│   └── seed.ts
├── .env.example
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

## Development Phases & Task Breakdown

### Phase 1 — Project Setup & Architecture
> Goal: Runnable Next.js app with database connected and folder structure in place.

| Task ID | Title | Status |
|---|---|---|
| 1.1 | Initialize Next.js 14 project with TypeScript | Completed |
| 1.2 | Install and configure Tailwind CSS v3 + shadcn/ui | Completed |
| 1.3 | Set up Prisma with PostgreSQL — define all models | Completed |
| 1.4 | Configure NextAuth v5 with multi-role Credentials provider | Pending |
| 1.5 | Set up folder structure and path aliases | Pending |
| 1.6 | Create `.env.example` with all required variables | Pending |
| 1.7 | Seed initial data (5 schemes, 1 admin user) | Pending |

---

### Phase 2 — UI/UX Design System
> Goal: Consistent design language across all pages; mobile-first layout shell.

| Task ID | Title | Status |
|---|---|---|
| 2.1 | Define color palette, typography, spacing tokens in Tailwind config | Completed |
| 2.2 | Build reusable layout components (Navbar, Sidebar, Footer, PageWrapper) | Completed |
| 2.3 | Build base UI components (Button, Card, Badge, Input, Select, Modal, Tabs) | Completed |
| 2.4 | Build responsive layout shell for student portal | Completed |
| 2.5 | Build responsive layout shell for admin portal | Completed |
| 2.6 | Add loading skeletons and empty-state components | Completed |

---

### Phase 3 — Authentication & Student Profiles
> Goal: Students and admins can register, log in, and manage their profiles.

| Task ID | Title | Status |
|---|---|---|
| 3.1 | Student registration page with email + phone + Aadhaar (mock) | Completed |
| 3.2 | Student login page (email + password) | Completed |
| 3.3 | Admin login page (separate route, role check) | Completed |
| 3.4 | Student profile creation wizard (personal, academic, income, caste details) | Completed |
| 3.5 | Student profile view/edit page | Completed |
| 3.6 | Role-based route protection middleware | Completed |
| 3.7 | Session management and logout | Completed |

---

### Phase 4 — Scholarship Scheme Management
> Goal: All 5 schemes are defined, browsable, and show eligibility criteria clearly.

| Task ID | Title | Status |
|---|---|---|
| 4.1 | Seed all 5 scheme definitions (eligibility, amounts, deadlines, documents required) | Completed |
| 4.2 | Scheme listing page — cards with key details | Completed |
| 4.3 | Scheme detail page — full eligibility, benefits, documents, deadlines | Completed |
| 4.4 | Eligibility Wizard — multi-step questionnaire → matched schemes | Completed |
| 4.5 | Student dashboard — scheme recommendations based on profile | Completed |

---

### Phase 5 — Application & Document Management
> Goal: Students can apply for schemes and upload required documents.

| Task ID | Title | Status |
|---|---|---|
| 5.1 | Application model and status enum (DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, DISBURSED) | Pending |
| 5.2 | Multi-step application form — scheme-specific fields | Pending |
| 5.3 | Application draft save and resume | Pending |
| 5.4 | Document upload component — PDF/image, size limits, preview | Pending |
| 5.5 | Document library — upload once, attach to multiple applications | Pending |
| 5.6 | Application submission confirmation and reference number generation | Pending |
| 5.7 | Student applications list page — all past and current applications | Pending |

---

### Phase 6 — Application Tracking & Disbursement
> Goal: Students see real-time status; admins can sanction and record disbursements.

| Task ID | Title | Status |
|---|---|---|
| 6.1 | Application status tracker component (stage timeline with icons) | Pending |
| 6.2 | Application detail page for students (read-only, with status timeline) | Pending |
| 6.3 | Admin: application review queue — list, filter, sort | Pending |
| 6.4 | Admin: application detail view — student info, documents, verification status | Pending |
| 6.5 | Admin: approve / reject workflow with remarks | Pending |
| 6.6 | Admin: sanction letter generation (PDF, mock) | Pending |
| 6.7 | Admin: disbursement recording — amount, date, transaction ref | Pending |
| 6.8 | Disbursement status visible to student on tracker | Pending |

---

### Phase 7 — JAGO AI Chatbot
> Goal: Floating chatbot on all pages answers scholarship questions using Claude AI.

| Task ID | Title | Status |
|---|---|---|
| 7.1 | Anthropic Claude API client setup + API route `/api/chat` | Pending |
| 7.2 | Build chatbot UI widget — floating button, slide-up panel, message bubbles | Pending |
| 7.3 | Define system prompt with all 5 scheme details, eligibility rules, deadlines | Pending |
| 7.4 | Add conversation history (session-scoped, in-memory) | Pending |
| 7.5 | JAGO personality — friendly, Hindi/English bilingual responses | Pending |
| 7.6 | Quick-action buttons — "Check eligibility", "Track application", "Required documents" | Pending |

---

### Phase 8 — Verification & API Integration Layer
> Goal: Mock government API integrations for document/identity verification.

| Task ID | Title | Status |
|---|---|---|
| 8.1 | Mock Aadhaar verification API — verify UID, return name/DOB/address | Pending |
| 8.2 | Mock income certificate verification — verify cert number, return income | Pending |
| 8.3 | Mock caste certificate verification — verify cert number, return caste | Pending |
| 8.4 | Mock domicile/residence certificate verification | Pending |
| 8.5 | Verification status model — per-document verification record with timestamp | Pending |
| 8.6 | Admin: trigger verification, see mock results, override if needed | Pending |
| 8.7 | Clearly label all mock integrations in UI with "⚠️ Mock Integration" badge | Pending |

---

### Phase 9 — Admin Dashboard & Analytics
> Goal: Officials get actionable analytics and full application management.

| Task ID | Title | Status |
|---|---|---|
| 9.1 | Admin dashboard overview — KPI cards (total apps, pending, approved, disbursed) | Pending |
| 9.2 | Scheme-wise application breakdown charts | Pending |
| 9.3 | State/district filter for application lists | Pending |
| 9.4 | User management — create/deactivate admin accounts, assign regions | Pending |
| 9.5 | Export — CSV export of application data | Pending |
| 9.6 | Deadline management — scheme deadline configuration by super admin | Pending |

---

### Phase 10 — Notifications & Alerts
> Goal: Students receive timely updates at every application stage change.

| Task ID | Title | Status |
|---|---|---|
| 10.1 | Notification model — in-app notifications with read/unread state | Pending |
| 10.2 | Notification bell icon in navbar with count badge | Pending |
| 10.3 | Notifications list page — all alerts, mark as read | Pending |
| 10.4 | Email notification on application submit, approval, rejection, disbursement | Pending |
| 10.5 | Admin alerts — new submissions in their region | Pending |
| 10.6 | Deadline reminders — email to students with pending drafts 7 days before close | Pending |

---

### Phase 11 — Testing, Security & Deployment
> Goal: Production-ready, secure, deployable build.

| Task ID | Title | Status |
|---|---|---|
| 11.1 | Input validation — Zod schemas on all API routes | Pending |
| 11.2 | Rate limiting on auth and chat routes | Pending |
| 11.3 | File upload security — MIME type validation, size limits | Pending |
| 11.4 | RBAC audit — ensure admin routes cannot be accessed by students | Pending |
| 11.5 | Environment variable audit — ensure no secrets in client bundle | Pending |
| 11.6 | Responsive/mobile testing across breakpoints | Pending |
| 11.7 | Vercel deployment configuration | Pending |
| 11.8 | Production database setup (Neon) and seed | Pending |
| 11.9 | Final README update with setup instructions | Pending |

---

## Current Development Status

**Phase**: Phase 2 complete — moving to Phase 3
**Last updated**: 2026-12-22

### Completed Features
- Phase 1 (1.1–1.3): Next.js initialized, Tailwind + shadcn/ui, Prisma schema
- Phase 2 (2.1–2.6): Color tokens, `PortalShell` sidebar+navbar, auth layout, student + admin portal shells, `EmptyState`, `Skeleton` components
- Admin routes fixed to `/admin/*` prefix (`(admin)/admin/` subfolder)

### Pending Features
- Phase 1: 1.4 (NextAuth multi-role), 1.5–1.7 (folder aliases, .env.example, seed)
- Phase 3+: Auth pages, profiles, schemes, applications, etc.

---

## Setup & Execution Instructions

> Will be updated as each phase is completed.

### Prerequisites (planned)
- Node.js 18+
- PostgreSQL (local or Neon)
- Anthropic API key

### Development (planned)
```bash
cd S-Prob
npm install
cp .env.example .env.local
# Fill in .env.local
npx prisma db push
npx prisma db seed
npm run dev
```

### Environment Variables (planned)
```env
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
ANTHROPIC_API_KEY=...
CLOUDINARY_URL=...          # optional for dev
RESEND_API_KEY=...          # optional for dev
```

---

## Complete Task Checklist

### Phase 1 — Setup
- [x] 1.1 Initialize Next.js 14 project
- [x] 1.2 Tailwind + shadcn/ui
- [x] 1.3 Prisma + DB schema
- [ ] 1.4 NextAuth multi-role
- [ ] 1.5 Folder structure
- [ ] 1.6 .env.example
- [ ] 1.7 Seed data

### Phase 2 — Design System
- [x] 2.1 Tailwind tokens
- [x] 2.2 Layout components
- [x] 2.3 Base UI components
- [x] 2.4 Student portal shell
- [x] 2.5 Admin portal shell
- [x] 2.6 Skeletons + empty states

### Phase 3 — Auth & Profiles
- [x] 3.1 Student registration
- [x] 3.2 Student login
- [x] 3.3 Admin login
- [x] 3.4 Profile wizard
- [x] 3.5 Profile edit
- [x] 3.6 Route protection
- [x] 3.7 Session / logout

### Phase 4 — Schemes
- [x] 4.1 Seed 5 schemes
- [x] 4.2 Scheme listing
- [x] 4.3 Scheme detail
- [x] 4.4 Eligibility wizard
- [x] 4.5 Student dashboard

### Phase 5 — Applications & Documents
- [ ] 5.1 Application model
- [ ] 5.2 Application form
- [ ] 5.3 Draft save/resume
- [ ] 5.4 Document upload
- [ ] 5.5 Document library
- [ ] 5.6 Submission confirmation
- [ ] 5.7 Applications list

### Phase 6 — Tracking & Disbursement
- [ ] 6.1 Status tracker component
- [ ] 6.2 Student application detail
- [ ] 6.3 Admin review queue
- [ ] 6.4 Admin application detail
- [ ] 6.5 Approve/reject workflow
- [ ] 6.6 Sanction letter (PDF)
- [ ] 6.7 Disbursement recording
- [ ] 6.8 Disbursement on tracker

### Phase 7 — JAGO Chatbot
- [ ] 7.1 Claude API + /api/chat
- [ ] 7.2 Chatbot UI widget
- [ ] 7.3 System prompt
- [ ] 7.4 Conversation history
- [ ] 7.5 Bilingual responses
- [ ] 7.6 Quick-action buttons

### Phase 8 — Verification APIs
- [ ] 8.1 Mock Aadhaar verify
- [ ] 8.2 Mock income verify
- [ ] 8.3 Mock caste verify
- [ ] 8.4 Mock domicile verify
- [ ] 8.5 Verification model
- [ ] 8.6 Admin verify UI
- [ ] 8.7 Mock labels in UI

### Phase 9 — Admin Dashboard
- [ ] 9.1 KPI overview cards
- [ ] 9.2 Scheme-wise charts
- [ ] 9.3 State/district filter
- [ ] 9.4 User management
- [ ] 9.5 CSV export
- [ ] 9.6 Deadline management

### Phase 10 — Notifications
- [ ] 10.1 Notification model
- [ ] 10.2 Navbar bell icon
- [ ] 10.3 Notifications list
- [ ] 10.4 Email on status change
- [ ] 10.5 Admin region alerts
- [ ] 10.6 Deadline reminders

### Phase 11 — Security & Deploy
- [ ] 11.1 Zod validation
- [ ] 11.2 Rate limiting
- [ ] 11.3 File upload security
- [ ] 11.4 RBAC audit
- [ ] 11.5 Env var audit
- [ ] 11.6 Mobile testing
- [ ] 11.7 Vercel deploy config
- [ ] 11.8 Production DB
- [ ] 11.9 Final README
