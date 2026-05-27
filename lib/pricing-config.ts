export type FeatureKey =
  | "liveActionCenter"
  | "caMoneyRadar"
  | "dailyIntelligence"
  | "caGrowthStudio"
  | "brandBuilder"
  | "contentCalendar"
  | "leadMagnets"
  | "reportPreview"
  | "apiSync"
  | "prioritySupport";

export type DashboardPackage = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  monthlyPrice?: number;
  annualPrice?: number;
  clientLimit?: number | null;
  includedCredits?: number;
  isFounderPlan?: boolean;
  isRecommended?: boolean;
  badgeText?: string;
  features: Record<FeatureKey, boolean>;
  isActive: boolean;
  displayOrder: number;
};

export type ClientSizeBand = {
  id: string;
  name: "small" | "medium" | "large" | "enterprise";
  label: string;
  minTurnover?: number | null;
  maxTurnover?: number | null;
  description?: string;
  isActive: boolean;
  displayOrder: number;
};

export type ReportTypeConfig = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  category: "quick" | "annual" | "detailed" | "premium" | "loan-readiness";
  isClientFacing: boolean;
  isDownloadable: boolean;
  previewAllowed: boolean;
  isActive: boolean;
  displayOrder: number;
};

export type ReportCreditRule = {
  id: string;
  reportTypeId: string;
  clientSizeBandId: string;
  creditsRequired: number | null;
  suggestedFeeMin?: number;
  suggestedFeeMax?: number;
  isActive: boolean;
};

export type CreditPack = {
  id: string;
  name: string;
  credits: number;
  bonusCredits?: number;
  price: number;
  validityDays?: number | null;
  isRecommended?: boolean;
  badgeText?: string;
  isActive: boolean;
  displayOrder: number;
};

const fullFeatures: Record<FeatureKey, boolean> = {
  liveActionCenter: true,
  caMoneyRadar: true,
  dailyIntelligence: true,
  caGrowthStudio: true,
  brandBuilder: true,
  contentCalendar: true,
  leadMagnets: true,
  reportPreview: true,
  apiSync: false,
  prioritySupport: false,
};

export const DEFAULT_DASHBOARD_PACKAGES: DashboardPackage[] = [
  { id: "pkg-starter", name: "Starter", slug: "starter", description: "For small CA practices.", monthlyPrice: 999, annualPrice: 9999, clientLimit: 25, includedCredits: 0, features: fullFeatures, isActive: true, displayOrder: 10 },
  { id: "pkg-growth", name: "Growth", slug: "growth", description: "For recurring advisory across a larger base.", monthlyPrice: 2999, annualPrice: 29999, clientLimit: 100, includedCredits: 0, isRecommended: true, badgeText: "Recommended", features: fullFeatures, isActive: true, displayOrder: 20 },
  { id: "pkg-scale", name: "Scale", slug: "scale", description: "For teams monitoring client cohorts.", monthlyPrice: 6999, annualPrice: 69999, clientLimit: 250, includedCredits: 0, features: { ...fullFeatures, apiSync: true }, isActive: true, displayOrder: 30 },
  { id: "pkg-firm", name: "Firm", slug: "firm", description: "For established firms.", monthlyPrice: 11999, annualPrice: 119999, clientLimit: 500, includedCredits: 0, features: { ...fullFeatures, apiSync: true, prioritySupport: true }, isActive: true, displayOrder: 40 },
  { id: "pkg-network", name: "Network", slug: "network", description: "Custom plan for networks.", clientLimit: null, includedCredits: 0, features: { ...fullFeatures, apiSync: true, prioritySupport: true }, isActive: true, displayOrder: 50 },
  { id: "pkg-founder-lite", name: "Founding Partner Lite", slug: "founding-lite", annualPrice: 5999, clientLimit: 25, includedCredits: 20, isFounderPlan: true, badgeText: "Founder", features: fullFeatures, isActive: true, displayOrder: 60 },
  { id: "pkg-founder-pro", name: "Founding Partner Pro", slug: "founding-pro", annualPrice: 11999, clientLimit: 100, includedCredits: 60, isFounderPlan: true, isRecommended: true, badgeText: "Founder Pro", features: fullFeatures, isActive: true, displayOrder: 70 },
  { id: "pkg-founder-elite", name: "Founding Partner Elite", slug: "founding-elite", annualPrice: 24999, clientLimit: 250, includedCredits: 150, isFounderPlan: true, badgeText: "Founder Elite", features: { ...fullFeatures, apiSync: true, prioritySupport: true }, isActive: true, displayOrder: 80 },
];

export const DEFAULT_CLIENT_SIZE_BANDS: ClientSizeBand[] = [
  { id: "size-small", name: "small", label: "Micro / Small", minTurnover: 0, maxTurnover: 50000000, description: "Up to Rs 5 crore", isActive: true, displayOrder: 10 },
  { id: "size-medium", name: "medium", label: "Medium", minTurnover: 50000000, maxTurnover: 250000000, description: "Rs 5 crore to Rs 25 crore", isActive: true, displayOrder: 20 },
  { id: "size-large", name: "large", label: "Large", minTurnover: 250000000, maxTurnover: 1000000000, description: "Rs 25 crore to Rs 100 crore", isActive: true, displayOrder: 30 },
  { id: "size-enterprise", name: "enterprise", label: "Enterprise", minTurnover: 1000000000, maxTurnover: null, description: "Above Rs 100 crore", isActive: true, displayOrder: 40 },
];

export const DEFAULT_REPORT_TYPES: ReportTypeConfig[] = [
  { id: "report-quick", name: "Quick Business Health Snapshot", slug: "quick_snapshot", category: "quick", isClientFacing: true, isDownloadable: true, previewAllowed: true, isActive: true, displayOrder: 10 },
  { id: "report-annual", name: "Annual Business Health Report", slug: "annual", category: "annual", isClientFacing: true, isDownloadable: true, previewAllowed: true, isActive: true, displayOrder: 20 },
  { id: "report-detailed-2y", name: "Detailed 2-Year Trend Report", slug: "detailed_2y", category: "detailed", isClientFacing: true, isDownloadable: true, previewAllowed: true, isActive: true, displayOrder: 30 },
  { id: "report-premium-advisory", name: "Premium Advisory Report", slug: "premium_advisory", category: "premium", isClientFacing: true, isDownloadable: true, previewAllowed: true, isActive: true, displayOrder: 40 },
  { id: "report-loan-readiness", name: "Loan Readiness Report", slug: "loan_readiness", category: "loan-readiness", isClientFacing: true, isDownloadable: true, previewAllowed: true, isActive: true, displayOrder: 50 },
];

const rule = (reportTypeId: string, clientSizeBandId: string, creditsRequired: number | null, suggestedFeeMin?: number, suggestedFeeMax?: number): ReportCreditRule => ({
  id: `${reportTypeId}-${clientSizeBandId}`,
  reportTypeId,
  clientSizeBandId,
  creditsRequired,
  suggestedFeeMin,
  suggestedFeeMax,
  isActive: true,
});

export const DEFAULT_REPORT_CREDIT_RULES: ReportCreditRule[] = [
  ...DEFAULT_CLIENT_SIZE_BANDS.map((size) => rule("report-quick", size.id, 0)),
  rule("report-annual", "size-small", 1, 999, 1999),
  rule("report-annual", "size-medium", 2, 2499, 4999),
  rule("report-annual", "size-large", 4, 5000, 10000),
  rule("report-annual", "size-enterprise", null),
  rule("report-detailed-2y", "size-small", 3, 2499, 4999),
  rule("report-detailed-2y", "size-medium", 5, 5000, 10000),
  rule("report-detailed-2y", "size-large", 10, 10000, 25000),
  rule("report-detailed-2y", "size-enterprise", null),
  rule("report-premium-advisory", "size-small", 6, 5000, 10000),
  rule("report-premium-advisory", "size-medium", 10, 10000, 25000),
  rule("report-premium-advisory", "size-large", 25, 25000, 75000),
  rule("report-premium-advisory", "size-enterprise", null),
  rule("report-loan-readiness", "size-small", 6, 5000, 15000),
  rule("report-loan-readiness", "size-medium", 12, 15000, 40000),
  rule("report-loan-readiness", "size-large", 25, 40000, 100000),
  rule("report-loan-readiness", "size-enterprise", null),
];

export const DEFAULT_CREDIT_PACKS: CreditPack[] = [
  { id: "credit-starter", name: "Starter Credit Pack", credits: 25, price: 4999, isActive: true, displayOrder: 10 },
  { id: "credit-growth", name: "Growth Credit Pack", credits: 60, price: 9999, isRecommended: true, badgeText: "Popular", isActive: true, displayOrder: 20 },
  { id: "credit-scale", name: "Scale Credit Pack", credits: 150, price: 19999, isActive: true, displayOrder: 30 },
  { id: "credit-firm", name: "Firm Credit Pack", credits: 400, price: 49999, isActive: true, displayOrder: 40 },
];

export function inr(value?: number | null) {
  if (value === null || value === undefined) return "Custom";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function credits(value?: number | null) {
  if (value === null || value === undefined) return "Custom";
  return `${value} credit${value === 1 ? "" : "s"}`;
}
