"use client";

import type { JobDepartment } from "@cosmo/shared";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronsUpDown,
  Search,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { formatJobDate } from "@/lib/job-dates";
import type { PublicJob } from "@/lib/public-api";
import { jobPath } from "@/lib/site-links";
import { cn } from "@/lib/utils";

type SortKey = "title" | "openedAt";

interface Sort {
  key: SortKey;
  direction: "asc" | "desc";
}

const DEFAULT_SORT: Sort = { key: "openedAt", direction: "desc" };
const SHOW_CONTROLS = false;

const HEAD_CELL_CLASS =
  "h-11 border-b border-brand-200 bg-brand-100 px-3.5 text-left font-display text-[13px] font-semibold whitespace-nowrap text-brand-700 [&+&]:border-l [&+&]:border-l-brand-200";
const CELL_CLASS =
  "border-b border-rule px-3.5 py-3.5 align-top transition-colors duration-150 group-last:border-b-0 group-hover:bg-brand-100/45 md:[&+&]:border-l md:[&+&]:border-l-rule max-md:border-0 max-md:p-0 max-md:group-hover:bg-transparent";
const CONTROL_CLASS =
  "h-10 rounded-lg border border-ink/25 bg-white text-sm text-ink transition-colors duration-150 hover:border-ink/45 focus:border-brand";

interface SortButtonProps {
  label: string;
  isActive: boolean;
  direction: Sort["direction"];
  onClick: () => void;
}

function SortButton({ label, isActive, direction, onClick }: SortButtonProps) {
  const ActiveIcon = direction === "asc" ? ArrowUp : ArrowDown;
  const Icon = isActive ? ActiveIcon : ChevronsUpDown;

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-sm transition-colors duration-150 hover:text-brand"
    >
      {label}
      <Icon aria-hidden className="size-3.5" />
    </button>
  );
}

function ariaSort(sort: Sort, key: SortKey) {
  if (sort.key !== key) {
    return undefined;
  }

  return sort.direction === "asc" ? "ascending" : "descending";
}

interface JobsTableProps {
  jobs: PublicJob[];
  isFilterable?: boolean;
}

export function JobsTable({ jobs, isFilterable = false }: JobsTableProps) {
  const t = useTranslations("careers");
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState<JobDepartment | "">("");
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);

  const hasControls = isFilterable && SHOW_CONTROLS;
  const departments = [...new Set(jobs.map((job) => job.department))];
  const search = query.trim().toLocaleLowerCase(locale);
  const collator = new Intl.Collator(locale);
  const direction = sort.direction === "asc" ? 1 : -1;

  const visibleJobs = jobs
    .filter(
      (job) =>
        (department === "" || job.department === department) &&
        job.title.toLocaleLowerCase(locale).includes(search),
    )
    .sort(
      (first, second) =>
        direction *
        (sort.key === "title"
          ? collator.compare(first.title, second.title)
          : first.openedAt.localeCompare(second.openedAt)),
    );

  const toggleSort = (key: SortKey) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: key === "title" ? "asc" : "desc" },
    );
  };

  const sortableLabel = (key: SortKey, label: string) =>
    hasControls ? (
      <SortButton
        label={label}
        isActive={sort.key === key}
        direction={sort.direction}
        onClick={() => toggleSort(key)}
      />
    ) : (
      label
    );

  return (
    <div>
      {hasControls && (
        <div className="flex flex-wrap items-center gap-2 rounded-t-control border border-b-0 border-rule bg-paper p-2.5">
          <label className="relative flex min-w-0 items-center max-sm:basis-full sm:w-75">
            <span className="sr-only">{t("jobs.search")}</span>
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 size-4 text-ink-3"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("jobs.search")}
              className={cn(
                CONTROL_CLASS,
                "w-full pr-3 pl-9 placeholder:text-ink-3",
              )}
            />
          </label>
          <label className="relative flex items-center">
            <span className="sr-only">{t("jobs.columns.department")}</span>
            <select
              value={department}
              onChange={(event) =>
                setDepartment(event.target.value as JobDepartment | "")
              }
              className={cn(CONTROL_CLASS, "appearance-none pr-9 pl-3")}
            >
              <option value="">{t("jobs.allDepartments")}</option>
              {departments.map((key) => (
                <option key={key} value={key}>
                  {t(`departments.${key}`)}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-3 size-4 text-ink-3"
            />
          </label>
          <p
            aria-live="polite"
            className="ml-auto pr-1.5 text-[13px] text-ink-3 tabular-nums"
          >
            {t("jobs.count", { count: visibleJobs.length })}
          </p>
        </div>
      )}

      <div
        className={cn(
          "overflow-hidden border border-rule",
          hasControls ? "rounded-b-control" : "rounded-control",
        )}
      >
        <table className="w-full border-separate border-spacing-0 text-[15px] max-md:block">
          <thead className="max-md:hidden">
            <tr>
              <th scope="col" className={cn(HEAD_CELL_CLASS, "w-12")}>
                <span className="sr-only">{t("jobs.columns.number")}</span>
              </th>
              <th
                scope="col"
                aria-sort={hasControls ? ariaSort(sort, "title") : undefined}
                className={HEAD_CELL_CLASS}
              >
                {sortableLabel("title", t("jobs.columns.position"))}
              </th>
              <th scope="col" className={cn(HEAD_CELL_CLASS, "w-[19%]")}>
                {t("jobs.columns.department")}
              </th>
              <th scope="col" className={cn(HEAD_CELL_CLASS, "w-[21%]")}>
                {t("jobs.location")}
              </th>
              <th scope="col" className={cn(HEAD_CELL_CLASS, "w-[11%]")}>
                {t("jobs.workType")}
              </th>
              <th
                scope="col"
                aria-sort={hasControls ? ariaSort(sort, "openedAt") : undefined}
                className={cn(HEAD_CELL_CLASS, "w-[11%]")}
              >
                {sortableLabel("openedAt", t("jobs.published"))}
              </th>
            </tr>
          </thead>
          <tbody className="max-md:block">
            {visibleJobs.map((job, index) => {
              const departmentName = t(`departments.${job.department}`);
              const workType = t(`jobs.types.${job.employmentType}`);
              const meta = [departmentName, job.location, workType].filter(
                Boolean,
              );

              return (
                <tr
                  key={job.slug}
                  className="group relative has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-brand max-md:grid max-md:gap-2 max-md:border-b max-md:border-rule max-md:px-4 max-md:py-4.5 max-md:last:border-b-0"
                >
                  <td
                    className={cn(
                      CELL_CLASS,
                      "text-right text-[13px] text-ink-3 tabular-nums max-md:hidden",
                    )}
                  >
                    {index + 1}
                  </td>
                  <td className={CELL_CLASS}>
                    <Link
                      href={jobPath(job.slug)}
                      className="font-display text-base leading-snug font-semibold text-ink transition-colors duration-150 group-hover:text-brand-700 after:absolute after:inset-0 focus-visible:outline-none"
                    >
                      {job.title}
                    </Link>
                    <span className="mt-1 block text-sm text-ink-2 md:hidden">
                      {meta.join(" · ")}
                    </span>
                  </td>
                  <td className={cn(CELL_CLASS, "text-ink-2 max-md:hidden")}>
                    {departmentName}
                  </td>
                  <td className={cn(CELL_CLASS, "text-ink-2 max-md:hidden")}>
                    <span
                      className="line-clamp-2"
                      title={job.location ?? undefined}
                    >
                      {job.location}
                    </span>
                  </td>
                  <td className={cn(CELL_CLASS, "text-ink-2 max-md:hidden")}>
                    {workType}
                  </td>
                  <td
                    className={cn(
                      CELL_CLASS,
                      "whitespace-nowrap tabular-nums max-md:flex max-md:gap-2 max-md:text-sm",
                    )}
                  >
                    <span className="text-ink-3 md:hidden">
                      {t("jobs.published")}
                    </span>
                    {formatJobDate(job.openedAt)}
                  </td>
                </tr>
              );
            })}
            {visibleJobs.length === 0 && (
              <tr className="max-md:block">
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-ink-2 max-md:block"
                >
                  {t("jobs.noMatches")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
