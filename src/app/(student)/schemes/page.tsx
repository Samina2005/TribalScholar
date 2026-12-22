import { prisma } from "@/lib/prisma";
import { SchemeCard } from "@/components/schemes/scheme-card";
import { EligibilitySection } from "@/components/schemes/eligibility-wizard";

export default async function SchemesPage() {
  const rawSchemes = await prisma.scheme.findMany({
    where: { isActive: true },
    orderBy: { type: "asc" },
  });

  // Serialize Prisma DateTimes so client components receive plain JSON
  const schemes = JSON.parse(JSON.stringify(rawSchemes));

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">
          Scholarship Schemes
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ministry of Tribal Affairs offers 5 scholarship schemes for Scheduled
          Tribe students at all levels of education.
        </p>
      </div>

      <EligibilitySection schemes={schemes} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {schemes.map((scheme: any) => (
          <SchemeCard key={scheme.id} scheme={scheme} />
        ))}
      </div>
    </div>
  );
}
