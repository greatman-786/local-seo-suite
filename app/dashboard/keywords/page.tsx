import { getSelectedBusiness } from "@/lib/current-business";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui";
import Link from "next/link";
import { KeywordWorkbench } from "./workbench";

export default async function KeywordsPage({
  searchParams,
}: {
  searchParams: { biz?: string };
}) {
  const { business } = await getSelectedBusiness(searchParams.biz);

  if (!business) {
    return (
      <EmptyState
        title="Add a business first"
        description="Keyword research is tailored to your business profile. Add a location to begin."
        action={<Link href="/dashboard/onboarding" className="btn-primary">Add business</Link>}
      />
    );
  }

  const tracked = await prisma.keyword.findMany({
    where: { businessId: business.id, status: "tracking" },
    orderBy: [{ tier: "asc" }, { opportunityScore: "desc" }],
  });

  const latestStrategy = await prisma.keywordStrategy.findFirst({
    where: { businessId: business.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <KeywordWorkbench
        businessId={business.id}
        businessName={business.name}
        businessSummary={`${business.category} · ${business.city ?? "—"}${business.region ? ", " + business.region : ""}`}
        initialTracked={tracked}
        initialStrategy={latestStrategy ? JSON.parse(latestStrategy.payloadJson) : null}
      />
    </div>
  );
}
