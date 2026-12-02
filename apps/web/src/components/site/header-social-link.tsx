import type { SimpleIcon } from "simple-icons";
import { cn } from "@/lib/utils";

export const HEADER_ICON_TONE_CLASSES = {
  light: "hover:bg-brand-100 data-popup-open:bg-brand-100",
  dark: "hover:bg-white/10 data-popup-open:bg-white/10",
} as const;

export type HeaderIconTone = keyof typeof HEADER_ICON_TONE_CLASSES;

export const HEADER_ICON_CLASS =
  "grid size-10 place-items-center rounded-control transition-colors duration-150";

interface SocialIconProps {
  icon: SimpleIcon;
}

export function SocialIcon({ icon }: SocialIconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-6">
      <circle cx="12" cy="12" r="11.8" className="fill-white" />
      <path d={icon.path} fill={`#${icon.hex}`} />
    </svg>
  );
}

interface HeaderSocialLinkProps {
  url: string;
  icon: SimpleIcon;
  label?: string;
  tone?: HeaderIconTone;
}

export function HeaderSocialLink({
  url,
  icon,
  label = icon.title,
  tone = "light",
}: HeaderSocialLinkProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={cn(HEADER_ICON_CLASS, HEADER_ICON_TONE_CLASSES[tone])}
    >
      <SocialIcon icon={icon} />
    </a>
  );
}
