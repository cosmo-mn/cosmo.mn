import type { SimpleIcon } from "simple-icons";
import { cn } from "@/lib/utils";

const HEADER_ICON_TONE_CLASSES = {
  light: "hover:bg-brand-100",
  dark: "hover:bg-white/10",
} as const;

type HeaderIconTone = keyof typeof HEADER_ICON_TONE_CLASSES;

const HEADER_ICON_CLASS =
  "grid size-10 place-items-center rounded-control transition-colors duration-150";

interface SocialIconProps {
  icon: SimpleIcon;
}

function SocialIcon({ icon }: SocialIconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5">
      <circle cx="12" cy="12" r="11.8" className="fill-white" />
      <path d={icon.path} fill={`#${icon.hex}`} />
    </svg>
  );
}

interface HeaderSocialLinkProps {
  url: string;
  icon: SimpleIcon;
  tone?: HeaderIconTone;
}

export function HeaderSocialLink({
  url,
  icon,
  tone = "light",
}: HeaderSocialLinkProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={icon.title}
      className={cn(HEADER_ICON_CLASS, HEADER_ICON_TONE_CLASSES[tone])}
    >
      <SocialIcon icon={icon} />
    </a>
  );
}
