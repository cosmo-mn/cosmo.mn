"use client";

import { Menu } from "@base-ui/react/menu";
import { ArrowUpRight } from "lucide-react";
import { siWhatsapp } from "simple-icons";
import type { PublicWhatsappContact } from "@/lib/public-api";
import { cn } from "@/lib/utils";
import {
  HEADER_ICON_CLASS,
  HEADER_ICON_TONE_CLASSES,
  type HeaderIconTone,
  HeaderSocialLink,
  SocialIcon,
} from "./header-social-link";

interface WhatsappMenuProps {
  contacts: PublicWhatsappContact[];
  tone?: HeaderIconTone;
}

export function WhatsappMenu({ contacts, tone = "light" }: WhatsappMenuProps) {
  if (contacts.length === 0) {
    return null;
  }

  if (contacts.length === 1) {
    const [contact] = contacts;

    return (
      <HeaderSocialLink
        url={contact.url}
        icon={siWhatsapp}
        label={`${siWhatsapp.title}: ${contact.name}`}
        tone={tone}
      />
    );
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={siWhatsapp.title}
        className={cn(HEADER_ICON_CLASS, HEADER_ICON_TONE_CLASSES[tone])}
      >
        <SocialIcon icon={siWhatsapp} />
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={8} className="z-50">
          <Menu.Popup className="w-64 max-w-[calc(100vw-2rem)] origin-(--transform-origin) rounded-[14px] bg-white p-1.5 shadow-[0_0_0_1px_var(--color-rule),0_16px_40px_-16px_color-mix(in_srgb,var(--color-brand-night)_40%,transparent)] transition-[opacity,scale] duration-150 ease-(--ease-out) outline-none data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100">
            {contacts.map((contact) => (
              <Menu.LinkItem
                key={contact.id}
                href={contact.url}
                target="_blank"
                rel="noopener noreferrer"
                closeOnClick
                className="group flex items-center gap-3 rounded-[8px] px-3 py-2.5 outline-none data-highlighted:bg-brand-100"
              >
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="truncate text-sm font-semibold text-ink group-data-highlighted:text-brand-700">
                    {contact.name}
                  </span>
                  <span className="text-[13px] text-ink-3 tabular-nums">
                    {contact.number}
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 shrink-0 text-ink-3 group-data-highlighted:text-brand-700"
                />
              </Menu.LinkItem>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
