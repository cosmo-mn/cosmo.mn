import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { siWhatsapp } from "simple-icons";
import { whiteButtonClass } from "@/components/site/form-styles";
import { WhatsappIcon } from "@/components/site/social-icon";
import type {
  PublicSiteSetting,
  PublicWhatsappContact,
} from "@/lib/public-api";
import { phoneHref } from "@/lib/site-links";

const linkClass =
  "font-medium text-white underline decoration-white/35 underline-offset-4 transition-[text-decoration-color] duration-150 hover:decoration-white";

interface DetailRow {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: React.ReactNode;
}

interface ContactDetailsProps {
  setting: PublicSiteSetting | null;
  whatsappContacts: PublicWhatsappContact[];
}

export async function ContactDetails({
  setting,
  whatsappContacts,
}: ContactDetailsProps) {
  const t = await getTranslations("contact");
  const rows: DetailRow[] = [];

  if (setting?.address) {
    rows.push({
      icon: MapPin,
      label: t("address"),
      value: <span className="whitespace-pre-line">{setting.address}</span>,
    });
  }

  if (setting?.workingHours) {
    rows.push({ icon: Clock, label: t("hours"), value: setting.workingHours });
  }

  if (setting?.phone) {
    rows.push({
      icon: Phone,
      label: t("phoneLabel"),
      value: (
        <a href={phoneHref(setting.phone)} className={linkClass}>
          {setting.phone}
        </a>
      ),
    });
  }

  if (whatsappContacts.length > 0) {
    rows.push({
      icon: WhatsappIcon,
      label: siWhatsapp.title,
      value: (
        <ul className="grid gap-2.5">
          {whatsappContacts.map((contact) => (
            <li key={contact.id} className="grid justify-items-start">
              <a
                href={contact.url}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {contact.number}
              </a>
              <span className="text-[13px] text-night-text">
                {contact.name}
              </span>
            </li>
          ))}
        </ul>
      ),
    });
  }

  if (setting?.email) {
    rows.push({
      icon: Mail,
      label: t("emailLabel"),
      value: (
        <a href={`mailto:${setting.email}`} className={linkClass}>
          {setting.email}
        </a>
      ),
    });
  }

  return (
    <div className="flex w-full flex-1 flex-col items-start gap-8">
      {rows.length > 0 && (
        <dl className="grid w-full">
          {rows.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="grid gap-1.5 border-t border-white/14 py-3.5 first:border-t-0 first:pt-0 sm:grid-cols-[132px_minmax(0,1fr)] sm:gap-4"
            >
              <dt className="flex items-center gap-2.5 self-start pt-0.5 text-sm text-night-text">
                <Icon
                  className="size-4.5 shrink-0 text-brand-300"
                  strokeWidth={1.5}
                />
                {label}
              </dt>
              <dd className="pl-7 text-[15px] leading-relaxed text-white sm:pl-0">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {setting?.mapUrl && (
        <a
          href={setting.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${whiteButtonClass} xl:mt-auto`}
        >
          {t("directions")}
        </a>
      )}
    </div>
  );
}
