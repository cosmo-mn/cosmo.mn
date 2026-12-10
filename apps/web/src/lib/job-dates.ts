import { toCompanyDate } from "@cosmo/shared";

export function formatJobDate(isoDate: string) {
  return toCompanyDate(isoDate).replaceAll("-", ".");
}
