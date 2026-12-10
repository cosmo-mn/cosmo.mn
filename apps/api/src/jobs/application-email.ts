import type {
  ApplicationDistrict,
  ApplicationLanguage,
  CvApplicationInput,
  CvFileExtension,
  Gender,
  JobApplicationInput,
  LanguageLevel,
  MaritalStatus,
  PlannedTenure,
  StartOption,
} from '@cosmo/shared';
import { escapeHtml } from '../common/escape-html';
import type { MailMessage } from '../mail/mail.service';

const SITE_NAME = 'cosmo.mn вэбсайт';
const EMPTY = '-';

const GENDER_LABELS: Record<Gender, string> = {
  male: 'Эрэгтэй',
  female: 'Эмэгтэй',
};

const MARITAL_LABELS: Record<MaritalStatus, string> = {
  single: 'Ганц бие',
  married: 'Гэрлэсэн',
};

const TENURE_LABELS: Record<PlannedTenure, string> = {
  lessThanYear: '1 жилээс бага',
  oneToThree: '1–3 жил',
  threeToFive: '3–5 жил',
  overFive: '5 жилээс дээш',
};

const DISTRICT_LABELS: Record<ApplicationDistrict, string> = {
  bayangol: 'Баянгол',
  bayanzurkh: 'Баянзүрх',
  songinokhairkhan: 'Сонгинохайрхан',
  sukhbaatar: 'Сүхбаатар',
  khanUul: 'Хан-Уул',
  chingeltei: 'Чингэлтэй',
  nalaikh: 'Налайх',
  baganuur: 'Багануур',
  bagakhangai: 'Багахангай',
  countryside: 'Орон нутаг',
};

const LANGUAGE_LABELS: Record<ApplicationLanguage, string> = {
  english: 'Англи',
  russian: 'Орос',
  chinese: 'Хятад',
  korean: 'Солонгос',
  japanese: 'Япон',
  german: 'Герман',
};

const LEVEL_LABELS: Record<LanguageLevel, string> = {
  beginner: 'Анхан',
  intermediate: 'Дунд',
  advanced: 'Ахисан',
};

const START_LABELS: Record<StartOption, string> = {
  now: 'Шууд',
  twoWeeks: '2 долоо хоногийн дараа',
  oneMonth: '1 сарын дараа',
  custom: 'Тодорхой огноо',
};

interface Section {
  title: string;
  rows: [string, string][];
}

export interface ApplicationPhoto {
  buffer: Buffer;
  mimetype: string;
}

export interface ApplicationCv {
  buffer: Buffer;
  extension: CvFileExtension;
}

function toSingleLine(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

function orEmpty(value: string) {
  return value.trim() === '' ? EMPTY : value.trim();
}

function yearRange(from: string, to: string) {
  if (!from && !to) {
    return EMPTY;
  }

  return `${from || '?'}–${to || '?'}`;
}

function formatPhone(phone: string) {
  return `${phone.slice(0, 4)} ${phone.slice(4)}`;
}

function startLabel(input: JobApplicationInput) {
  if (!input.startOption) {
    return EMPTY;
  }

  if (input.startOption === 'custom' && input.startDate) {
    return input.startDate;
  }

  return START_LABELS[input.startOption];
}

function buildSections(input: JobApplicationInput): Section[] {
  const isCountryside = input.district === 'countryside';
  const education = input.education;

  const experienceRows: [string, string][] = input.hasNoExperience
    ? [['Ажлын туршлага', 'Туршлагагүй']]
    : input.previousJobs.flatMap((job, index): [string, string][] => {
        const leaveReasonRows: [string, string][] = job.isCurrent
          ? []
          : [['Ажлаас гарсан шалтгаан', orEmpty(job.leaveReason)]];

        return [
          [
            `Ажлын газар ${index + 1}`,
            `${orEmpty(job.company)}, ${orEmpty(job.role)}`,
          ],
          [
            'Ажилд орсон, гарсан',
            yearRange(job.from, job.isCurrent ? 'одоо' : job.to),
          ],
          ...leaveReasonRows,
        ];
      });

  const languageRows: [string, string][] =
    input.languages.length === 0
      ? [['Гадаад хэл', EMPTY]]
      : input.languages.flatMap((skill): [string, string][] => [
          [
            `${LANGUAGE_LABELS[skill.language]} хэл`,
            skill.level ? LEVEL_LABELS[skill.level] : EMPTY,
          ],
          ['Шалгалтын оноо', orEmpty(skill.examScore)],
        ]);

  const trainingRows = input.trainings.flatMap(
    (training, index): [string, string][] => [
      [
        `Сургалт ${index + 1}`,
        [training.institution, training.country]
          .map((part) => part.trim())
          .filter(Boolean)
          .join(', ') || EMPTY,
      ],
      ['Эзэмшсэн мэргэжил', orEmpty(training.field)],
      ['Үнэмлэх, гэрчилгээний дугаар', orEmpty(training.certificateNumber)],
      ['Хугацаа', yearRange(training.from, training.to)],
    ],
  );

  return [
    {
      title: 'Ажлын хүсэлт',
      rows: [
        [
          'Хүсч буй цалингийн хэмжээ',
          input.expectedSalary ? `${input.expectedSalary}₮` : EMPTY,
        ],
        [
          'Тогтвортой ажиллах хугацаа',
          input.plannedTenure ? TENURE_LABELS[input.plannedTenure] : EMPTY,
        ],
      ],
    },
    {
      title: 'Хувийн мэдээлэл',
      rows: [
        ['Овог', input.lastName],
        ['Нэр', input.firstName],
        ['Нас', String(input.age)],
        ['Хүйс', GENDER_LABELS[input.gender]],
        ['Регистрийн дугаар', orEmpty(input.registerNumber.toUpperCase())],
        ['Төрсөн аймаг, хот', orEmpty(input.birthPlace)],
        [
          'Гэрлэлтийн байдал',
          input.maritalStatus ? MARITAL_LABELS[input.maritalStatus] : EMPTY,
        ],
        ['Утас', formatPhone(input.phone)],
        ['Имэйл', orEmpty(input.email)],
        ['Дүүрэг', input.district ? DISTRICT_LABELS[input.district] : EMPTY],
        [isCountryside ? 'Аймаг, сум' : 'Хороо', orEmpty(input.khoroo)],
        ['Байр', orEmpty(input.building)],
        ['Тоот', orEmpty(input.unit)],
      ],
    },
    {
      title: 'Боловсрол',
      rows: [
        ['Сургуулийн нэр', orEmpty(education.school)],
        ['Улс, хот', orEmpty(education.location)],
        ['Мэргэжил', orEmpty(education.degree)],
        ['Диплом, гэрчилгээний дугаар', orEmpty(education.diplomaNumber)],
        [
          'Хугацаа',
          yearRange(
            education.from,
            education.isStudying ? 'одоо' : education.to,
          ),
        ],
      ],
    },
    {
      title: 'Мэргэшүүлэх сургалт',
      rows:
        trainingRows.length > 0
          ? trainingRows
          : [['Мэргэшүүлэх сургалт', EMPTY]],
    },
    {
      title: 'Ажлын туршлага',
      rows:
        experienceRows.length > 0
          ? experienceRows
          : [['Ажлын туршлага', EMPTY]],
    },
    {
      title: 'Ур чадвар',
      rows: [
        ...languageRows,
        [
          'Программ',
          [...input.software, input.otherSoftware.trim()]
            .filter(Boolean)
            .join(', ') || EMPTY,
        ],
        ['Ажилд орох', startLabel(input)],
      ],
    },
  ];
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

function photoFilename(input: JobApplicationInput, photo: ApplicationPhoto) {
  const extension = photo.mimetype === 'image/png' ? 'png' : 'jpg';
  return `tseej-zurag-${input.phone}.${extension}`;
}

export function buildApplicationEmail(
  input: JobApplicationInput,
  jobTitle: string,
  photo: ApplicationPhoto,
  recipient: string,
): MailMessage {
  const fullName = `${input.lastName} ${input.firstName}`;
  const sections = buildSections(input);
  const language = input.locale.toUpperCase();

  const text = [
    `Энэ анкет ${SITE_NAME}-аар «${jobTitle}» ажлын байранд илгээгдсэн.`,
    `Цээж зураг хавсралтад байна. Сайтын хэл: ${language}`,
    '',
    ...sections.map(sectionText).join('\n\n').split('\n'),
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; font-size: 14px; color: #222;">
      <p style="color: #666;">Энэ анкет <b>${SITE_NAME}</b>-аар илгээгдсэн. Цээж зураг хавсралтад байна.</p>
      <h2 style="margin: 0 0 4px; font-size: 20px;">${escapeHtml(fullName)}</h2>
      <p style="margin: 0; color: #1b4d7f;"><b>${escapeHtml(jobTitle)}</b> · ${escapeHtml(formatPhone(input.phone))} · ${language}</p>
      ${sections.map(sectionHtml).join('')}
    </div>
  `;

  return {
    to: recipient,
    ...(input.email ? { replyTo: input.email } : {}),
    subject: toSingleLine(`[${SITE_NAME}] Анкет: ${jobTitle} — ${fullName}`),
    html,
    text,
    attachments: [
      { filename: photoFilename(input, photo), content: photo.buffer },
    ],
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
