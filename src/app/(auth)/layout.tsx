export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex flex-col">
      {/* Government top banner */}
      <div className="bg-primary py-2 px-6 flex items-center justify-center">
        <span className="text-white text-xs font-medium text-center">
          Ministry of Tribal Affairs, Government of India — JAGO Scholarship Portal
        </span>
      </div>

      {/* Centered content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Branding */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-white text-3xl font-bold mb-3">
              J
            </div>
            <h1 className="text-2xl font-bold text-foreground">JAGO Portal</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Unified Tribal Scholarship Management
            </p>
          </div>
          {children}
        </div>
      </div>

      <div className="py-4 text-center text-xs text-muted-foreground">
        © 2026 Ministry of Tribal Affairs, Government of India
      </div>
    </div>
  );
}
