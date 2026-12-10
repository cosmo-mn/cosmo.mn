import type { CvApplicationInput, JobApplicationInput } from '@cosmo/shared';
import { buildApplicationEmail, buildCvEmail } from './application-email';

describe('buildApplicationEmail', () => {
  const photo = { buffer: Buffer.from('photo'), mimetype: 'image/jpeg' };
  const input: JobApplicationInput = {
    locale: 'mn',
    expectedSalary: '2,000,000',
    plannedTenure: 'threeToFive',
    lastName: 'Батын',
    firstName: 'Болд',
    age: 26,
    gender: 'male',
    registerNumber: 'уб95011512',
    birthPlace: 'Дархан',
    maritalStatus: 'single',
    phone: '88093511',
    email: '',
    district: 'khanUul',
    khoroo: '3',
    building: '12-р байр',
    unit: '45',
    education: {
      school: 'МУИС',
      location: 'Монгол, Улаанбаатар',
      degree: 'Нягтлан бодогч',
      diplomaNumber: '',
      from: '2016.09',
      to: '',
      isStudying: true,
    },
    trainings: [
      {
        institution: 'Мэргэжлийн сургалтын төв',
        country: 'Монгол',
        field: 'Нягтлан бодох бүртгэл',
        certificateNumber: 'ГЭ-1234',
        from: '2021.02',
        to: '2021.05',
      },
    ],
    hasNoExperience: false,
    previousJobs: [
      {
        company: 'ABC ХХК',
        role: 'Борлуулагч',
        from: '2020.03',
        to: '',
        isCurrent: true,
        leaveReason: '',
      },
    ],
    languages: [
      { language: 'english', level: 'intermediate', examScore: 'IELTS 6.5' },
      { language: 'russian', level: null, examScore: '' },
    ],
    software: ['Excel'],
    otherSoftware: '',
    startOption: 'twoWeeks',
    startDate: '',
  };

  it('хүний нөөцийн имэйл рүү ажлын байр, нэртэй гарчигтай илгээнэ', () => {
    const email = buildApplicationEmail(
      input,
      'Борлуулалтын төлөөлөгч',
      photo,
      'hr@cosmo.mn',
    );

    expect(email.to).toBe('hr@cosmo.mn');
    expect(email.subject).toBe(
      '[cosmo.mn вэбсайт] Анкет: Борлуулалтын төлөөлөгч — Батын Болд',
    );
  });

  it('цээж зургийг хавсралтаар нэмнэ', () => {
    const email = buildApplicationEmail(input, 'Нярав', photo, 'hr@cosmo.mn');

    expect(email.attachments).toEqual([
      { filename: 'tseej-zurag-88093511.jpg', content: photo.buffer },
    ]);
  });

  it('утас, хүйс, дүүрэг, боловсрол, сургалт, одоо ажиллаж буй ажлыг ойлгомжтой бичнэ', () => {
    const { text } = buildApplicationEmail(
      input,
      'Нярав',
      photo,
      'hr@cosmo.mn',
    );

    expect(text).toContain('Утас: 8809 3511');
    expect(text).toContain('Хүйс: Эрэгтэй');
    expect(text).toContain('Дүүрэг: Хан-Уул');
    expect(text).toContain('Хугацаа: 2016.09–одоо');
    expect(text).toContain('Сургуулийн нэр: МУИС');
    expect(text).toContain('Улс, хот: Монгол, Улаанбаатар');
    expect(text).toContain('Мэргэжил: Нягтлан бодогч');
    expect(text).toContain('Диплом, гэрчилгээний дугаар: -');
    expect(text).toContain('Сургалт 1: Мэргэжлийн сургалтын төв, Монгол');
    expect(text).toContain('Эзэмшсэн мэргэжил: Нягтлан бодох бүртгэл');
    expect(text).toContain('Үнэмлэх, гэрчилгээний дугаар: ГЭ-1234');
    expect(text).toContain('Хугацаа: 2021.02–2021.05');
    expect(text).toContain('Ажилд орсон, гарсан: 2020.03–одоо');
    expect(text).not.toContain('Ажлаас гарсан шалтгаан');
  });

  it('гарсан ажлын орсон, гарсан он сар ба гарсан шалтгааныг бичнэ', () => {
    const { text } = buildApplicationEmail(
      {
        ...input,
        previousJobs: [
          {
            ...input.previousJobs[0],
            to: '2023.06',
            isCurrent: false,
            leaveReason: 'Гэр бүлийн шалтгаанаар',
          },
        ],
      },
      'Нярав',
      photo,
      'hr@cosmo.mn',
    );

    expect(text).toContain('Ажилд орсон, гарсан: 2020.03–2023.06');
    expect(text).toContain('Ажлаас гарсан шалтгаан: Гэр бүлийн шалтгаанаар');
  });

  it('гадаад хэл бүрийн түвшин, шалгалтын оноог бичнэ', () => {
    const { text } = buildApplicationEmail(
      input,
      'Нярав',
      photo,
      'hr@cosmo.mn',
    );

    expect(text).toContain('Англи хэл: Дунд\nШалгалтын оноо: IELTS 6.5');
    expect(text).toContain('Орос хэл: -\nШалгалтын оноо: -');
  });

  it('орон нутаг сонгосон бол хаягийг «Аймаг, сум» гэж бичнэ', () => {
    const { text } = buildApplicationEmail(
      { ...input, district: 'countryside', khoroo: 'Дархан' },
      'Нярав',
      photo,
      'hr@cosmo.mn',
    );

    expect(text).toContain('Аймаг, сум: Дархан');
  });

  it('цалин, ажиллах хугацаа, регистр, төрсөн газар, гэрлэлтийн байдал, хаягийг бичиж, имэйл байвал хариуг горилогч руу чиглүүлнэ', () => {
    const withoutEmail = buildApplicationEmail(
      input,
      'Нярав',
      photo,
      'hr@cosmo.mn',
    );
    const withEmail = buildApplicationEmail(
      { ...input, email: 'bold@example.com' },
      'Нярав',
      photo,
      'hr@cosmo.mn',
    );

    expect(withoutEmail.text).toContain('Регистрийн дугаар: УБ95011512');
    expect(withoutEmail.text).toContain('Хүсч буй цалингийн хэмжээ: 2,000,000₮');
    expect(withoutEmail.text).toContain('Тогтвортой ажиллах хугацаа: 3–5 жил');
    expect(withoutEmail.text).toContain('Төрсөн аймаг, хот: Дархан');
    expect(withoutEmail.text).toContain('Гэрлэлтийн байдал: Ганц бие');
    expect(withoutEmail.text).toContain('Хороо: 3');
    expect(withoutEmail.text).toContain('Байр: 12-р байр');
    expect(withoutEmail.text).toContain('Тоот: 45');
    expect(withoutEmail.replyTo).toBeUndefined();
    expect(withEmail.replyTo).toBe('bold@example.com');
  });

  it('нэрэн дэх мөр шилжилтийг арилгаж гарчгийг нэг мөр болгоно', () => {
    const email = buildApplicationEmail(
      { ...input, firstName: 'Болд\r\nBcc: x@y.z' },
      'Нярав',
      photo,
      'hr@cosmo.mn',
    );

    expect(email.subject).not.toMatch(/[\r\n]/);
  });

  it('горилогчийн бичсэн HTML-ийг escape хийнэ', () => {
    const email = buildApplicationEmail(
      { ...input, lastName: '<script>alert(1)</script>' },
      'Нярав',
      photo,
      'hr@cosmo.mn',
    );

    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('&lt;script&gt;');
  });
});

describe('buildCvEmail', () => {
  const cv = { buffer: Buffer.from('%PDF-1.4'), extension: '.pdf' as const };
  const input: CvApplicationInput = {
    locale: 'en',
    name: 'Батын Болд',
    phone: '88093511',
    email: 'bold@example.com',
  };

  it('CV-г хавсаргаж, хариуг горилогч руу чиглүүлнэ', () => {
    const email = buildCvEmail(input, 'Нягтлан', cv, 'hr@cosmo.mn');

    expect(email.to).toBe('hr@cosmo.mn');
    expect(email.replyTo).toBe('bold@example.com');
    expect(email.subject).toBe('[cosmo.mn вэбсайт] CV: Нягтлан — Батын Болд');
    expect(email.attachments).toEqual([
      { filename: 'cv-88093511.pdf', content: cv.buffer },
    ]);
    expect(email.text).toContain('Утас: 8809 3511');
    expect(email.text).toContain('Сайтын хэл: EN');
  });

  it('нэр дэх HTML-ийг escape хийнэ', () => {
    const email = buildCvEmail(
      { ...input, name: '<b>Болд</b>' },
      'Нягтлан',
      cv,
      'hr@cosmo.mn',
    );

    expect(email.html).not.toContain('<b>Болд</b>');
    expect(email.html).toContain('&lt;b&gt;Болд&lt;/b&gt;');
  });
});
