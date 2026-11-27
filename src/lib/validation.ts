import { z } from "zod";
import { INDUSTRIES, ALL_PRODUCTS, STAGES, DEAL_ROLES, ACTIVITY_TYPES } from "./constants";

const dateString = z
  .string()
  .min(1, "Choose a date.")
  .refine((value) => !Number.isNaN(new Date(value).getTime()), "Enter a valid date.");

export const accountSchema = z.object({
  name: z.string().min(2, "Enter the company name."),
  industry: z.enum(INDUSTRIES),
  website: z.string().trim().optional().or(z.literal("")),
  location: z.string().trim().optional().or(z.literal("")),
  ownerId: z.string().min(1, "Choose an owner."),
});

export const contactSchema = z.object({
  accountId: z.string().min(1),
  name: z.string().min(2, "Enter a name."),
  title: z.string().trim().optional().or(z.literal("")),
  email: z.string().email("Enter a valid email.").optional().or(z.literal("")),
  phone: z.string().trim().optional().or(z.literal("")),
  dealRole: z.enum(DEAL_ROLES),
  isPrimary: z.boolean().optional(),
});

export const leadSchema = z.object({
  name: z.string().min(2, "Enter a name."),
  company: z.string().min(2, "Enter a company."),
  email: z.string().email("Enter a valid email.").optional().or(z.literal("")),
  phone: z.string().trim().optional().or(z.literal("")),
  source: z.string().min(1),
  ownerId: z.string().min(1, "Choose an owner."),
  notes: z.string().trim().optional().or(z.literal("")),
});

export const dealSchema = z.object({
  name: z.string().min(2, "Name the deal."),
  accountId: z.string().min(1, "Choose an account."),
  product: z.enum(ALL_PRODUCTS),
  industry: z.enum(INDUSTRIES),
  value: z.coerce.number().min(0, "Value can't be negative."),
  currency: z.string().default("USD"),
  stage: z.enum(STAGES).default("QUALIFY"),
  nextStep: z.string().min(3, "Add the next step — every deal needs one."),
  nextStepDate: dateString,
  ownerId: z.string().min(1, "Choose an owner."),
  lossReason: z.string().trim().optional().or(z.literal("")),
});

export const activitySchema = z
  .object({
    type: z.enum(ACTIVITY_TYPES),
    body: z.string().min(3, "Add a short summary."),
    accountId: z.string().optional(),
    contactId: z.string().optional(),
    dealId: z.string().optional(),
  })
  .refine((data) => data.accountId || data.dealId || data.contactId, {
    message: "Attach the activity to an account, contact or deal.",
  });

export const taskSchema = z.object({
  title: z.string().min(3, "Describe the task."),
  dueDate: dateString,
  assigneeId: z.string().min(1),
  accountId: z.string().optional().or(z.literal("")),
  dealId: z.string().optional().or(z.literal("")),
});

export const convertLeadSchema = z.object({
  leadId: z.string().min(1),
  industry: z.enum(INDUSTRIES),
  product: z.enum(ALL_PRODUCTS),
  value: z.coerce.number().min(0),
  nextStep: z.string().min(3, "Add a next step."),
  nextStepDate: dateString,
  contactTitle: z.string().trim().optional().or(z.literal("")),
});

export const lossReasonSchema = z.string().min(3, "Add a short loss reason.");

export type AccountInput = z.infer<typeof accountSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type LeadInput = z.infer<typeof leadSchema>;
export type DealInput = z.infer<typeof dealSchema>;
export type ActivityInput = z.infer<typeof activitySchema>;
export type TaskInput = z.infer<typeof taskSchema>;
