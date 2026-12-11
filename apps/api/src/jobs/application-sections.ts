import type {
  ApplicationDistrict,
  ApplicationLanguage,
  Gender,
  JobApplicationInput,
  LanguageLevel,
  MaritalStatus,
  PlannedTenure,
  StartOption,
} from '@cosmo/shared';

type LanguageSkill = JobApplicationInput['languages'][number];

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

export interface ApplicationField {
  label: string;
  value: string;
  isWide?: boolean;
}

export interface ApplicationGroup {
  title?: string;
  columns?: number;
  fields: ApplicationField[];
}

export interface ApplicationSection {
  title: string;
  groups: ApplicationGroup[];
}

function orEmpty(value: string) {
  return value.trim() === '' ? EMPTY : value.trim();
}

function joinOrEmpty(parts: string[]) {
  return (
    parts
      .map((part) => part.trim())
      .filter(Boolean)
      .join(', ') || EMPTY
  );
}

function yearRange(from: string, to: string) {
  return `${orEmpty(from)} – ${orEmpty(to)}`;
}

function languageValue(skill: LanguageSkill) {
  const level = skill.level ? LEVEL_LABELS[skill.level] : EMPTY;
  const score = skill.examScore.trim();

  return score ? `${level} (${score})` : level;
}

export function formatPhone(phone: string) {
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

function requestSection(input: JobApplicationInput): ApplicationSection {
  return {
    title: 'Ажлын хүсэлт',
    groups: [
      {
        fields: [
          {
            label: 'Хүсч буй цалингийн хэмжээ',
            value: input.expectedSalary ? `${input.expectedSalary}₮` : EMPTY,
          },
          {
            label: 'Тогтвортой ажиллах хугацаа',
            value: input.plannedTenure
              ? TENURE_LABELS[input.plannedTenure]
              : EMPTY,
          },
          { label: 'Ажилд орох', value: startLabel(input) },
        ],
      },
    ],
  };
}

function basicSection(input: JobApplicationInput): ApplicationSection {
  const isCountryside = input.district === 'countryside';

  return {
    title: '1. Үндсэн мэдээлэл',
    groups: [
      {
        fields: [
          { label: 'Овог', value: input.lastName },
          { label: 'Нэр', value: input.firstName },
          { label: 'Нас', value: String(input.age) },
          { label: 'Хүйс', value: GENDER_LABELS[input.gender] },
          {
            label: 'Регистрийн дугаар',
            value: orEmpty(input.registerNumber.toUpperCase()),
          },
          { label: 'Төрсөн аймаг, хот', value: orEmpty(input.birthPlace) },
          {
            label: 'Гэрлэлтийн байдал',
            value: input.maritalStatus
              ? MARITAL_LABELS[input.maritalStatus]
              : EMPTY,
          },
          { label: 'Утасны дугаар', value: formatPhone(input.phone) },
          { label: 'Имэйл', value: orEmpty(input.email) },
        ],
      },
      {
        title: 'Гэрийн хаяг',
        columns: 4,
        fields: [
          {
            label: 'Дүүрэг',
            value: input.district ? DISTRICT_LABELS[input.district] : EMPTY,
          },
          {
            label: isCountryside ? 'Аймаг, сум' : 'Хороо',
            value: orEmpty(input.khoroo),
          },
          { label: 'Байр', value: orEmpty(input.building) },
          { label: 'Тоот', value: orEmpty(input.unit) },
        ],
      },
    ],
  };
}

function trainingGroups(input: JobApplicationInput): ApplicationGroup[] {
  if (input.trainings.length === 0) {
    return [{ fields: [{ label: 'Мэргэшүүлэх сургалт', value: EMPTY }] }];
  }

  return input.trainings.map((training, index) => ({
    title: `Мэргэшүүлэх сургалт ${index + 1}`,
    fields: [
      { label: 'Сургуулийн нэр', value: orEmpty(training.institution) },
      { label: 'Улс', value: orEmpty(training.country) },
      { label: 'Эзэмшсэн мэргэжил', value: orEmpty(training.field) },
      {
        label: 'Үнэмлэх, гэрчилгээний дугаар',
        value: orEmpty(training.certificateNumber),
      },
      { label: 'Элссэн он, сар', value: orEmpty(training.from) },
      { label: 'Төгссөн он, сар', value: orEmpty(training.to) },
    ],
  }));
}

function educationSection(input: JobApplicationInput): ApplicationSection {
  const { education } = input;

  return {
    title: '2. Боловсрол',
    groups: [
      {
        fields: [
          { label: 'Сургуулийн нэр', value: orEmpty(education.school) },
          { label: 'Улс, хот', value: orEmpty(education.location) },
          { label: 'Мэргэжил', value: orEmpty(education.degree) },
          {
            label: 'Диплом, гэрчилгээний дугаар',
            value: orEmpty(education.diplomaNumber),
          },
          { label: 'Элссэн он, сар', value: orEmpty(education.from) },
          {
            label: 'Төгссөн он, сар',
            value: education.isStudying
              ? 'Одоо суралцаж байгаа'
              : orEmpty(education.to),
          },
        ],
      },
      ...trainingGroups(input),
    ],
  };
}

function experienceSection(input: JobApplicationInput): ApplicationSection {
  const title = '3. Ажлын туршлага';

  if (input.hasNoExperience || input.previousJobs.length === 0) {
    const value = input.hasNoExperience ? 'Туршлагагүй' : EMPTY;
    return {
      title,
      groups: [{ fields: [{ label: 'Ажлын туршлага', value }] }],
    };
  }

  return {
    title,
    groups: input.previousJobs.map((job, index) => ({
      title: `Ажлын газар ${index + 1}`,
      fields: [
        { label: 'Байгууллагын нэр', value: orEmpty(job.company) },
        { label: 'Албан тушаал', value: orEmpty(job.role) },
        {
          label: 'Ажилласан хугацаа',
          value: yearRange(job.from, job.isCurrent ? 'одоо' : job.to),
        },
        ...(job.isCurrent
          ? []
          : [
              {
                label: 'Ажлаас гарсан шалтгаан',
                value: orEmpty(job.leaveReason),
                isWide: true,
              },
            ]),
      ],
    })),
  };
}

function skillsSection(input: JobApplicationInput): ApplicationSection {
  const languageFields: ApplicationField[] =
    input.languages.length === 0
      ? [{ label: 'Гадаад хэл', value: EMPTY }]
      : input.languages.map((skill) => ({
          label: `${LANGUAGE_LABELS[skill.language]} хэл`,
          value: languageValue(skill),
        }));

  return {
    title: '4. Ур чадвар, нэмэлт мэдээлэл',
    groups: [
      {
        fields: [
          ...languageFields,
          {
            label: 'Программ',
            value: joinOrEmpty([...input.software, input.otherSoftware]),
            isWide: true,
          },
        ],
      },
    ],
  };
}

export function buildApplicationSections(
  input: JobApplicationInput,
): ApplicationSection[] {
  return [
    requestSection(input),
    basicSection(input),
    educationSection(input),
    experienceSection(input),
    skillsSection(input),
  ];
}
