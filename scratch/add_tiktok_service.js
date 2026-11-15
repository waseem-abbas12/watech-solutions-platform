const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'lib', 'catalogue-data.ts');
let content = fs.readFileSync(filePath, 'utf8');

const target = `  {
    id: "srv-meta-capi",
    categoryId: "cat-ads",
    categorySlug: "paid-advertising",
    slug: "meta-capi",`;

const addition = `  {
    id: "srv-tiktok-ads",
    categoryId: "cat-ads",
    categorySlug: "paid-advertising",
    slug: "tiktok-performance-ads",
    name: "TikTok High-Growth Performance Ads",
    shortTagline: "Viral hook campaigns & low-CPA lead generation on Pakistan's fastest growing entertainment platform.",
    fullDescription: "High-volume, low-CPA advertising campaigns on TikTok. Leverages spark ads, native creator formats, and instant lead forms to acquire younger demographic buyers and viral e-commerce orders.",
    capabilityStatus: "active_in_house",
    pricingModelType: "recurring_monthly",
    baseOneTimePrice: 25000,
    baseMonthlyPrice: 50000,
    thirdPartyPassThroughDescription: "Ad spend paid directly to TikTok Ads Manager via international credit card.",
    options: [
      {
        id: "opt-tiktok-starter",
        name: "TikTok Growth Tier",
        description: "Ad account setup, Spark Ads configuration, pixel integration, and weekly creative refresh.",
        oneTimePriceAmount: 25000,
        monthlyRetainerAmount: 50000,
        estimatedThirdPartyExpenseRange: "PKR 60,000 - 150,000 / mo",
        includedDeliverableIds: ["del-tiktok-setup", "del-tiktok-mgmt"],
        turnaroundDays: 7,
      },
      {
        id: "opt-tiktok-scale",
        name: "TikTok Scale Tier",
        description: "Aggressive multi-hook creative rotation, instant form funnels, and daily ROAS bid scaling.",
        oneTimePriceAmount: 35000,
        monthlyRetainerAmount: 85000,
        estimatedThirdPartyExpenseRange: "PKR 150,000 - 400,000 / mo",
        includedDeliverableIds: ["del-tiktok-setup", "del-tiktok-mgmt", "del-tiktok-scale"],
        turnaroundDays: 10,
      },
    ],
    deliverables: [
      { id: "del-tiktok-setup", title: "TikTok Ad Manager & Pixel Setup", description: "Business Center verification, pixel events, and custom audiences.", isStandard: true },
      { id: "del-tiktok-mgmt", title: "Weekly Creative Testing & Optimization", description: "Constant testing of viral hooks, captions, and audience angles.", isStandard: true },
      { id: "del-tiktok-scale", title: "Instant Form & Spark Ads Scaling", description: "High-volume lead collection directly within TikTok.", isStandard: false },
    ],
    addOns: [],
    targetAudienceTags: ["D2C brands", "Fashion & apparel", "Viral food & gadgets", "High-volume lead gen"],
    requiredPrerequisiteServiceIds: [],
    displayOrder: 12,
    isActive: true,
    version: 1,
  },
  {
    id: "srv-meta-capi",
    categoryId: "cat-ads",
    categorySlug: "paid-advertising",
    slug: "meta-capi",`;

const normalizedContent = content.replace(/\r\n/g, '\n');
const normalizedTarget = target.replace(/\r\n/g, '\n');
const normalizedAddition = addition.replace(/\r\n/g, '\n');

if (normalizedContent.includes(normalizedTarget)) {
  const updated = normalizedContent.replace(normalizedTarget, normalizedAddition);
  const finalContent = content.includes('\r\n') ? updated.replace(/\n/g, '\r\n') : updated;
  fs.writeFileSync(filePath, finalContent, 'utf8');
  console.log('Successfully added TikTok Performance Ads to catalogue-data.ts!');
} else {
  console.error('Target not found in catalogue-data.ts');
  process.exit(1);
}
