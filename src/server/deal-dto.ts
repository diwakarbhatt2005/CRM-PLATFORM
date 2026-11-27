import type { Stage } from "@/lib/constants";
import { STAGE_LABELS } from "@/lib/constants";

export type DealCardDTO = {
  id: string;
  name: string;
  accountId: string;
  accountName: string;
  accountWebsite: string | null;
  product: string;
  industry: string;
  value: number;
  currency: string;
  stage: Stage;
  stageLabel: string;
  nextStep: string;
  nextStepDate: string;
  stageEnteredAt: string;
  daysInStage: number;
  lossReason: string | null;
  ownerId: string;
  ownerName: string;
  ownerTitle: string | null;
  activityCount: number;
  contactCount: number;
  primaryContactName: string | null;
  primaryContactEmail: string | null;
};

type DealRecord = {
  id: string;
  name: string;
  accountId: string;
  product: string;
  industry: string;
  value: number;
  currency: string;
  stage: string;
  nextStep: string;
  nextStepDate: Date;
  stageEnteredAt: Date;
  lossReason: string | null;
  ownerId: string;
  owner: { name: string; title: string | null };
  account: {
    name: string;
    website: string | null;
    contacts: { name: string; email: string | null; isPrimary: boolean }[];
    _count: { contacts: number };
  };
  _count: { activities: number };
};

export function toDealCard(deal: DealRecord): DealCardDTO {
  const primary = deal.account.contacts.find((c) => c.isPrimary) ?? deal.account.contacts[0] ?? null;
  return {
    id: deal.id,
    name: deal.name,
    accountId: deal.accountId,
    accountName: deal.account.name,
    accountWebsite: deal.account.website,
    product: deal.product,
    industry: deal.industry,
    value: deal.value,
    currency: deal.currency,
    stage: deal.stage as Stage,
    stageLabel: STAGE_LABELS[deal.stage as Stage] ?? deal.stage,
    nextStep: deal.nextStep,
    nextStepDate: deal.nextStepDate.toISOString(),
    stageEnteredAt: deal.stageEnteredAt.toISOString(),
    daysInStage: Math.max(
      0,
      Math.round((Date.now() - deal.stageEnteredAt.getTime()) / 86_400_000),
    ),
    lossReason: deal.lossReason,
    ownerId: deal.ownerId,
    ownerName: deal.owner.name,
    ownerTitle: deal.owner.title,
    activityCount: deal._count.activities,
    contactCount: deal.account._count.contacts,
    primaryContactName: primary?.name ?? null,
    primaryContactEmail: primary?.email ?? null,
  };
}
