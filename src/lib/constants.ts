import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Building2,
  CalendarCheck,
  Cpu,
  Megaphone,
  Radar,
  Activity as ActivityIcon,
  LayoutDashboard,
  Settings,
  Users,
  Zap,
} from "lucide-react";

export const ROLES = ["SALESPERSON", "MANAGER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  SALESPERSON: "Salesperson",
  MANAGER: "Manager",
  ADMIN: "Admin",
};

export const INDUSTRIES = [
  "Aviation",
  "Energy & Materials",
  "Retail",
  "Life Sciences",
  "Sports",
  "Government",
  "Insurance",
] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const PRODUCTS = ["mcube", "PlanQ", "LC-Max", "ADMAlytics"] as const;
export const SERVICES = [
  "Data & AI",
  "Cloud",
  "App Development",
  "IoT",
  "Mobility",
  "Cybersecurity",
] as const;
export const ALL_PRODUCTS = [...PRODUCTS, ...SERVICES] as const;
export type Product = (typeof ALL_PRODUCTS)[number];

export const PRODUCT_META: Record<string, { label: string; icon: LucideIcon; blurb: string }> = {
  mcube: { label: "mcube", icon: Cpu, blurb: "AI platform" },
  PlanQ: { label: "PlanQ", icon: Radar, blurb: "Radiation oncology" },
  "LC-Max": { label: "LC-Max", icon: Zap, blurb: "Refineries" },
  ADMAlytics: { label: "ADMAlytics", icon: ActivityIcon, blurb: "Biopharma" },
};

export const STAGES = [
  "QUALIFY",
  "DISCOVERY",
  "DEMO",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
] as const;
export type Stage = (typeof STAGES)[number];

export const OPEN_STAGES: Stage[] = ["QUALIFY", "DISCOVERY", "DEMO", "PROPOSAL", "NEGOTIATION"];

export const STAGE_LABELS: Record<Stage, string> = {
  QUALIFY: "Qualify",
  DISCOVERY: "Discovery",
  DEMO: "Demo / PoC",
  PROPOSAL: "Proposal / RFP",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
};

export const STAGE_SHORT_LABELS: Record<Stage, string> = {
  QUALIFY: "Qualify",
  DISCOVERY: "Discovery",
  DEMO: "Demo/PoC",
  PROPOSAL: "Proposal",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
};

export const DEAL_ROLES = [
  "DECISION_MAKER",
  "TECHNICAL_EVALUATOR",
  "INFLUENCER",
  "PROCUREMENT",
  "CHAMPION",
] as const;
export type DealRole = (typeof DEAL_ROLES)[number];

export const DEAL_ROLE_LABELS: Record<DealRole, string> = {
  DECISION_MAKER: "Decision maker",
  TECHNICAL_EVALUATOR: "Technical evaluator",
  INFLUENCER: "Influencer",
  PROCUREMENT: "Procurement",
  CHAMPION: "Champion",
};

export const ACTIVITY_TYPES = ["CALL", "MEETING", "NOTE"] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const ACTIVITY_META: Record<
  ActivityType,
  { label: string; icon: LucideIcon; tone: string }
> = {
  CALL: { label: "Call", icon: Briefcase, tone: "text-accent" },
  MEETING: { label: "Meeting", icon: Users, tone: "text-accent" },
  NOTE: { label: "Note", icon: Megaphone, tone: "text-muted-foreground" },
};

export const LEAD_STATUSES = ["NEW", "QUALIFIED", "CONVERTED", "DISQUALIFIED"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  QUALIFIED: "Qualified",
  CONVERTED: "Converted",
  DISQUALIFIED: "Disqualified",
};

export const LEAD_SOURCES = [
  "Inbound",
  "Outbound",
  "Referral",
  "Event",
  "Partner",
  "RFP",
  "Website",
] as const;

export const MAIN_NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/accounts", label: "Accounts & Contacts", icon: Building2 },
  { href: "/leads", label: "Leads", icon: Radar },
  { href: "/deals", label: "Deals", icon: Briefcase },
  { href: "/tasks", label: "Activities & Reminders", icon: CalendarCheck },
  { href: "/settings", label: "Settings", icon: Settings },
];

export const STALE_STAGE_DAYS = 14;
export const STALE_DEAL_DAYS = 21;

export const DEAL_COLUMNS: {
  id: string;
  label: string;
  stages: Stage[];
  kind: "open" | "closed";
}[] = [
  { id: "QUALIFY", label: "Qualify", stages: ["QUALIFY"], kind: "open" },
  { id: "DISCOVERY", label: "Discovery", stages: ["DISCOVERY"], kind: "open" },
  { id: "DEMO", label: "Demo / PoC", stages: ["DEMO"], kind: "open" },
  { id: "PROPOSAL", label: "Proposal / RFP", stages: ["PROPOSAL"], kind: "open" },
  { id: "NEGOTIATION", label: "Negotiation", stages: ["NEGOTIATION"], kind: "open" },
  { id: "CLOSED", label: "Won / Lost", stages: ["WON", "LOST"], kind: "closed" },
];

export function columnForStage(stage: Stage): string {
  const found = DEAL_COLUMNS.find((col) => col.stages.includes(stage));
  return found?.id ?? "QUALIFY";
}
