import {
  IconDoctor,
  IconFacialExpert,
  IconOperator,
  IconSecretary,
  IconSlimmingExpert,
} from "@/components/icons/beauty-icons";
import type { PersonnelType } from "./types";

type BadgeTone = "default" | "info" | "success" | "gold" | "warning";

export type PersonnelTypeMeta = {
  value: PersonnelType;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: BadgeTone;
};

/** Ordered list used for the type selector and list badges. */
export const PERSONNEL_TYPES: PersonnelTypeMeta[] = [
  {
    value: "secretary",
    label: "منشی",
    description: "پذیرش، هماهنگی و پیگیری نوبت‌ها",
    icon: IconSecretary,
    tone: "default",
  },
  {
    value: "operator",
    label: "اوپراتور",
    description: "پاسخگویی و ثبت مشتریان",
    icon: IconOperator,
    tone: "info",
  },
  {
    value: "doctor",
    label: "دکتر",
    description: "ویزیت و انجام خدمات تخصصی",
    icon: IconDoctor,
    tone: "success",
  },
  {
    value: "facial",
    label: "کارشناس فیشیال",
    description: "خدمات پوست و فیشیال",
    icon: IconFacialExpert,
    tone: "gold",
  },
  {
    value: "slimming",
    label: "کارشناس لاغری",
    description: "خدمات لاغری و تناسب اندام",
    icon: IconSlimmingExpert,
    tone: "warning",
  },
];

export function personnelTypeMeta(type: PersonnelType): PersonnelTypeMeta {
  return PERSONNEL_TYPES.find((item) => item.value === type) ?? PERSONNEL_TYPES[0];
}

/** Whether the type has a guarantor section. Doctors do not. */
export function requiresGuarantor(type: PersonnelType | ""): boolean {
  return type !== "" && type !== "doctor";
}

export function hasCustomerCounts(type: PersonnelType | ""): boolean {
  return type === "operator";
}

export function hasReferralCount(type: PersonnelType | ""): boolean {
  return type === "doctor";
}
