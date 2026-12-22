// Phase 8 — Mock government API verification
// All functions simulate real API responses for SIH demo purposes.

export async function verifyAadhaar(
  uid: string
): Promise<{ valid: boolean; name?: string; dob?: string; address?: string }> {
  // Mock: any 12-digit UID passes
  const valid = /^\d{12}$/.test(uid);
  return valid
    ? { valid: true, name: "Mock Name", dob: "1990-01-01", address: "Mock Address, India" }
    : { valid: false };
}

export async function verifyIncomeCertificate(
  certNumber: string
): Promise<{ valid: boolean; annualIncome?: number }> {
  const valid = certNumber.trim().length > 0;
  return valid ? { valid: true, annualIncome: 150000 } : { valid: false };
}

export async function verifyCasteCertificate(
  certNumber: string
): Promise<{ valid: boolean; category?: string }> {
  const valid = certNumber.trim().length > 0;
  return valid ? { valid: true, category: "ST" } : { valid: false };
}

export async function verifyDomicileCertificate(
  certNumber: string
): Promise<{ valid: boolean; state?: string }> {
  const valid = certNumber.trim().length > 0;
  return valid ? { valid: true, state: "Mock State" } : { valid: false };
}
