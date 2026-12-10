import type { EmploymentType, JobDepartment } from "@cosmo/shared";

export const DEPARTMENT_LABELS: Record<JobDepartment, string> = {
  warehouse: "Агуулах, түгээлтийн алба",
  sales: "Борлуулалтын алба",
  administration: "Захиргаа, хүний нөөцийн алба",
  finance: "Санхүү, бүртгэлийн алба",
  management: "Удирдлага",
  businessDevelopment: "Бизнес хөгжлийн алба",
  marketing: "Маркетингийн алба",
  it: "Мэдээлэл, технологийн алба",
};

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: "Бүтэн цаг",
  PART_TIME: "Хагас цаг",
  SHIFT: "Ээлжийн ажил",
  CONTRACT: "Гэрээт",
  INTERNSHIP: "Дадлага",
};
