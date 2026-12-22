// Phase 10 — Task 10.4: Email notifications (Resend / Nodemailer)
// Stub — wired up when RESEND_API_KEY is set in .env

export async function sendEmail(_opts: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  if (!process.env.RESEND_API_KEY) {
    console.log("[email] No RESEND_API_KEY — skipping send:", _opts.subject);
    return;
  }
  // TODO: implement with Resend SDK
  throw new Error("Email sending not yet implemented");
}
