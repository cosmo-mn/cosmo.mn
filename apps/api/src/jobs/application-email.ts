import type {
  CvApplicationInput,
  CvFileExtension,
  JobApplicationInput,
} from '@cosmo/shared';
import { escapeHtml } from '../common/escape-html';
import type { MailMessage } from '../mail/mail.service';
import { formatPhone } from './application-sections';

const SITE_NAME = 'cosmo.mn вэбсайт';

interface Section {
  title: string;
  rows: [string, string][];
}

export interface ApplicationCv {
  buffer: Buffer;
  extension: CvFileExtension;
}

function toSingleLine(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

function sectionText(section: Section) {
  return [
    section.title.toUpperCase(),
    ...section.rows.map(([label, value]) => `${label}: ${value}`),
  ].join('\n');
}

function sectionHtml(section: Section) {
  const rows = section.rows
    .map(
      ([label, value]) =>
        `<tr><td style="width: 180px; color: #555; vertical-align: top;">${escapeHtml(label)}</td><td style="white-space: pre-wrap;">${escapeHtml(value)}</td></tr>`,
    )
    .join('');

  return `<h3 style="margin: 20px 0 6px; font-size: 13px; letter-spacing: 0.08em; color: #1b4d7f;">${escapeHtml(section.title.toUpperCase())}</h3><table cellpadding="6" style="border-collapse: collapse; font-size: 14px;">${rows}</table>`;
}

function applicationPdfFilename(input: JobApplicationInput) {
  const name = `${input.lastName} ${input.firstName}`
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

  return `${['Анкет', name, input.phone].filter(Boolean).join('-')}.pdf`;
}

export function buildApplicationEmail(
  input: JobApplicationInput,
  jobTitle: string,
  pdf: Buffer,
  recipient: string,
): MailMessage {
  const fullName = `${input.lastName} ${input.firstName}`;
  const phone = formatPhone(input.phone);
  const language = input.locale.toUpperCase();

  const text = [
    `«${jobTitle}» ажлын байранд шинэ анкет ирлээ.`,
    `Нэр: ${fullName}`,
    `Утас: ${phone}`,
    'Анкетын бүх мэдээлэл, цээж зураг PDF хавсралтад байна.',
    '',
    `Энэ анкет ${SITE_NAME}-аар илгээгдсэн. Сайтын хэл: ${language}`,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; font-size: 14px; color: #222;">
      <p style="margin: 0 0 12px;"><b>${escapeHtml(jobTitle)}</b> ажлын байранд шинэ анкет ирлээ.</p>
      <h2 style="margin: 0 0 4px; font-size: 20px;">${escapeHtml(fullName)}</h2>
      <p style="margin: 0 0 12px; color: #1b4d7f;">${escapeHtml(phone)}</p>
      <p style="margin: 0 0 16px;">Анкетын бүх мэдээлэл, цээж зураг PDF хавсралтад байна.</p>
      <p style="margin: 0; color: #666; font-size: 12px;">Энэ анкет <b>${SITE_NAME}</b>-аар илгээгдсэн. Сайтын хэл: ${language}</p>
    </div>
  `;

  return {
    to: recipient,
    ...(input.email ? { replyTo: input.email } : {}),
    subject: toSingleLine(`[${SITE_NAME}] Анкет: ${jobTitle} — ${fullName}`),
    html,
    text,
    attachments: [{ filename: applicationPdfFilename(input), content: pdf }],
  };
}

export function buildCvEmail(
  input: CvApplicationInput,
  jobTitle: string,
  cv: ApplicationCv,
  recipient: string,
): MailMessage {
  const language = input.locale.toUpperCase();
  const contact: Section = {
    title: 'Холбоо барих',
    rows: [
      ['Овог, нэр', input.name],
      ['Утас', formatPhone(input.phone)],
      ['Имэйл', input.email],
    ],
  };

  const text = [
    `Энэ CV ${SITE_NAME}-аар «${jobTitle}» ажлын байранд илгээгдсэн.`,
    `CV файл хавсралтад байна. Сайтын хэл: ${language}`,
    '',
    sectionText(contact),
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; font-size: 14px; color: #222;">
      <p style="color: #666;">Энэ CV <b>${SITE_NAME}</b>-аар илгээгдсэн. CV файл хавсралтад байна.</p>
      <h2 style="margin: 0 0 4px; font-size: 20px;">${escapeHtml(input.name)}</h2>
      <p style="margin: 0; color: #1b4d7f;"><b>${escapeHtml(jobTitle)}</b> · ${language}</p>
      ${sectionHtml(contact)}
    </div>
  `;

  return {
    to: recipient,
    replyTo: input.email,
    subject: toSingleLine(`[${SITE_NAME}] CV: ${jobTitle} — ${input.name}`),
    html,
    text,
    attachments: [
      { filename: `cv-${input.phone}${cv.extension}`, content: cv.buffer },
    ],
  };
}
