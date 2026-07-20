import Link from "next/link";
import { getSelectedBusiness } from "@/lib/current-business";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui";
import { ReviewInbox } from "./inbox";

export default async function ReviewsPage({ searchParams }: { searchParams: { biz?: string } }) {
  const { business } = await getSelectedBusiness(searchParams.biz);
  if (!business) {
    return (
      <EmptyState
        title="Add a business first"
        description="Review aggregation is per location."
        action={<Link href="/dashboard/onboarding" className="btn-primary">Add business</Link>}
      />
    );
  }

  const reviews = await prisma.review.findMany({
    where: { businessId: business.id },
    orderBy: { reviewedAt: "desc" },
  });

  return <ReviewInbox businessName={business.name} reviews={reviews} />;
}
