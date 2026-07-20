import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@local.test";
  const passwordHash = await bcrypt.hash("demodemo", 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Demo Owner", passwordHash },
  });

  await prisma.business.deleteMany({ where: { ownerId: user.id } });

  const biz = await prisma.business.create({
    data: {
      ownerId: user.id,
      name: "Brooklyn Heights Pizza Co.",
      category: "Italian Restaurant",
      website: "https://brooklynheightspizza.example.com",
      phone: "(718) 555-0142",
      addressLine: "142 Court Street",
      city: "Brooklyn",
      region: "NY",
      postalCode: "11201",
      country: "US",
      serviceRadius: 3,
      yearsInBusiness: 4,
      services: "dine-in, takeout, delivery, catering",
      uniqueSellingPoints: "wood-fired pizza, homemade pasta, family recipes",
      description: "Family-owned Italian restaurant serving wood-fired pizza and homemade pasta in Brooklyn Heights.",
    },
  });

  const reviews = [
    {
      platform: "google",
      authorName: "Sarah K.",
      rating: 5,
      text: "Absolutely the best pizza in Brooklyn Heights! The wood-fired crust is unreal and the staff was so welcoming. We'll be back every weekend.",
      reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      responded: false,
    },
    {
      platform: "yelp",
      authorName: "Michael Rodriguez",
      rating: 2,
      text: "Waited 45 minutes for delivery and the pizza arrived cold. Sauce was good but the experience was disappointing.",
      reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4),
      responded: false,
    },
    {
      platform: "google",
      authorName: "Priya Patel",
      rating: 4,
      text: "Great pasta, friendly service. Only complaint is the dining room gets loud on weekends.",
      reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
      responded: true,
      responseText: "Thank you Priya! We're so glad you enjoyed the pasta. We're working on adding sound panels to soften the energy on busy nights — hope to see you back soon!",
    },
    {
      platform: "facebook",
      authorName: "James O.",
      rating: 5,
      text: "Catered our office party for 40 people — punctual, friendly, and the antipasti spread was the highlight of the event. Highly recommend.",
      reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
      responded: false,
    },
    {
      platform: "google",
      authorName: "Lena Chen",
      rating: 3,
      text: "Good pizza but the gluten-free crust options are limited. Hoping they expand the menu.",
      reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 18),
      responded: false,
    },
  ];

  for (const r of reviews) {
    await prisma.review.create({
      data: {
        businessId: biz.id,
        ...r,
        sentiment: r.rating >= 4 ? "positive" : r.rating === 3 ? "neutral" : "negative",
      },
    });
  }

  const competitors = [
    { name: "Tony's Pizzeria", website: "https://tonys.example.com", rating: 4.6, reviewCount: 412, rank: 1 },
    { name: "DUMBO Pizza Kitchen", website: "https://dumbopizza.example.com", rating: 4.5, reviewCount: 287, rank: 2 },
    { name: "Sal's Brick Oven", website: "https://salsbrickoven.example.com", rating: 4.4, reviewCount: 198, rank: 3 },
  ];
  for (const c of competitors) {
    await prisma.competitor.create({ data: { businessId: biz.id, ...c } });
  }

  const seedKeywords = [
    { phrase: "italian restaurant brooklyn heights", type: "long_tail", intent: "commercial", searchVolume: 480, difficulty: 35, cpc: 2.4, opportunityScore: 88, tier: 1, position: 6 },
    { phrase: "wood fired pizza brooklyn", type: "medium_tail", intent: "commercial", searchVolume: 720, difficulty: 48, cpc: 3.1, opportunityScore: 74, tier: 2, position: 12 },
    { phrase: "best italian brooklyn", type: "medium_tail", intent: "commercial", searchVolume: 1900, difficulty: 62, cpc: 3.5, opportunityScore: 52, tier: 3, position: 28 },
    { phrase: "pizza delivery brooklyn heights", type: "long_tail", intent: "transactional", searchVolume: 320, difficulty: 28, cpc: 4.2, opportunityScore: 92, tier: 1, position: 4 },
    { phrase: "italian catering near me", type: "medium_tail", intent: "commercial", searchVolume: 880, difficulty: 41, cpc: 5.6, opportunityScore: 71, tier: 2, position: 14 },
    { phrase: "where to get authentic italian food in brooklyn", type: "long_tail", intent: "informational", searchVolume: 90, difficulty: 18, cpc: 1.1, opportunityScore: 84, tier: 4, position: 9 },
  ] as const;

  for (const k of seedKeywords) {
    const created = await prisma.keyword.create({
      data: {
        businessId: biz.id,
        phrase: k.phrase,
        type: k.type,
        intent: k.intent,
        searchVolume: k.searchVolume,
        difficulty: k.difficulty,
        cpc: k.cpc,
        opportunityScore: k.opportunityScore,
        tier: k.tier,
        reasoning: "Seeded demo keyword for the AI keyword research showcase.",
        status: "tracking",
        source: "ai",
      },
    });
    await prisma.ranking.create({
      data: {
        keywordId: created.id,
        businessId: biz.id,
        position: k.position,
        serpFeature: k.position <= 3 ? "local_pack" : "organic",
        device: "desktop",
        locationLabel: "Brooklyn, NY",
      },
    });
  }

  // Trigger a GBP audit + citation scan via the mock providers so the dashboard isn't empty.
  const { mockGbpAudit, mockCitationScan } = await import("../lib/mock-providers");
  const audit = mockGbpAudit(biz);
  await prisma.gbpAudit.create({
    data: {
      businessId: biz.id,
      completenessScore: audit.completenessScore,
      categoryScore: audit.categoryScore,
      photosScore: audit.photosScore,
      reviewsScore: audit.reviewsScore,
      postsScore: audit.postsScore,
      qaScore: audit.qaScore,
      attributesScore: audit.attributesScore,
      findingsJson: JSON.stringify(audit.findings),
    },
  });

  const citations = mockCitationScan(biz);
  for (const c of citations) {
    await prisma.citation.create({
      data: {
        businessId: biz.id,
        directory: c.directory,
        url: c.url,
        napName: c.napName,
        napAddress: c.napAddress,
        napPhone: c.napPhone,
        napWebsite: c.napWebsite,
        consistent: c.consistent,
        authority: c.authority,
        status: c.status,
        tier: c.tier,
      },
    });
  }

  console.log(`Seeded demo user ${email} / demodemo`);
  console.log(`Business: ${biz.name} (id=${biz.id})`);
  console.log(`Keywords: ${seedKeywords.length}, Reviews: ${reviews.length}, Citations: ${citations.length}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
