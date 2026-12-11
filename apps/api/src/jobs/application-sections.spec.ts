import type { JobApplicationInput } from '@cosmo/shared';
import { jobApplicationInput as input } from '../../test/helpers/job-application-input';
import { buildApplicationSections } from './application-sections';

function fieldLines(application: JobApplicationInput) {
  return buildApplicationSections(application).flatMap((section) =>
    section.groups.flatMap((group) =>
      group.fields.map((field) => `${field.label}: ${field.value}`),
    ),
  );
}

function groupTitles(application: JobApplicationInput) {
  return buildApplicationSections(application).flatMap((section) =>
    section.groups.map((group) => group.title),
  );
}

describe('buildApplicationSections', () => {
  it('хэсгүүдийг сайтын анкетын дарааллаар өгнө', () => {
    const titles = buildApplicationSections(input).map(
      (section) => section.title,
    );

    expect(titles).toEqual([
      'Ажлын хүсэлт',
      '1. Үндсэн мэдээлэл',
      '2. Боловсрол',
      '3. Ажлын туршлага',
      '4. Ур чадвар, нэмэлт мэдээлэл',
    ]);
  });

  it('ажлын хүсэлт, хувийн мэдээлэл, хаягийг ойлгомжтой бичнэ', () => {
    const lines = fieldLines(input);

    expect(lines).toContain('Хүсч буй цалингийн хэмжээ: 2,000,000₮');
    expect(lines).toContain('Тогтвортой ажиллах хугацаа: 3–5 жил');
    expect(lines).toContain('Ажилд орох: 2 долоо хоногийн дараа');
    expect(lines).toContain('Регистрийн дугаар: УБ95011512');
    expect(lines).toContain('Хүйс: Эрэгтэй');
    expect(lines).toContain('Төрсөн аймаг, хот: Дархан');
    expect(lines).toContain('Гэрлэлтийн байдал: Ганц бие');
    expect(lines).toContain('Утасны дугаар: 8809 3511');
    expect(lines).toContain('Имэйл: -');
    expect(lines).toContain('Дүүрэг: Хан-Уул');
    expect(lines).toContain('Хороо: 3');
    expect(lines).toContain('Байр: 12-р байр');
    expect(lines).toContain('Тоот: 45');
  });

  it('орон нутаг сонгосон бол хаягийг «Аймаг, сум» гэж бичнэ', () => {
    const lines = fieldLines({
      ...input,
      district: 'countryside',
      khoroo: 'Дархан',
    });

    expect(lines).toContain('Аймаг, сум: Дархан');
  });

  it('боловсрол ба мэргэшүүлэх сургалтыг бичнэ', () => {
    const lines = fieldLines(input);

    expect(lines).toContain('Сургуулийн нэр: МУИС');
    expect(lines).toContain('Улс, хот: Монгол, Улаанбаатар');
    expect(lines).toContain('Мэргэжил: Нягтлан бодогч');
    expect(lines).toContain('Диплом, гэрчилгээний дугаар: -');
    expect(lines).toContain('Элссэн он, сар: 2016.09');
    expect(lines).toContain('Төгссөн он, сар: Одоо суралцаж байгаа');
    expect(groupTitles(input)).toContain('Мэргэшүүлэх сургалт 1');
    expect(lines).toContain('Сургуулийн нэр: Мэргэжлийн сургалтын төв');
    expect(lines).toContain('Эзэмшсэн мэргэжил: Нягтлан бодох бүртгэл');
    expect(lines).toContain('Үнэмлэх, гэрчилгээний дугаар: ГЭ-1234');
    expect(lines).toContain('Төгссөн он, сар: 2021.05');
  });

  it('сургалтгүй бол «Мэргэшүүлэх сургалт: -» гэж бичнэ', () => {
    expect(fieldLines({ ...input, trainings: [] })).toContain(
      'Мэргэшүүлэх сургалт: -',
    );
  });

  it('одоо ажиллаж буй ажлыг гарсан шалтгаангүй бичнэ', () => {
    const lines = fieldLines(input);

    expect(groupTitles(input)).toContain('Ажлын газар 1');
    expect(lines).toContain('Байгууллагын нэр: ABC ХХК');
    expect(lines).toContain('Албан тушаал: Борлуулагч');
    expect(lines).toContain('Ажилласан хугацаа: 2020.03 – одоо');
    expect(lines.some((line) => line.startsWith('Ажлаас гарсан'))).toBe(false);
  });

  it('гарсан ажлын хугацаа ба гарсан шалтгааныг бичнэ', () => {
    const lines = fieldLines({
      ...input,
      previousJobs: [
        {
          ...input.previousJobs[0],
          to: '2023.06',
          isCurrent: false,
          leaveReason: 'Гэр бүлийн шалтгаанаар',
        },
      ],
    });

    expect(lines).toContain('Ажилласан хугацаа: 2020.03 – 2023.06');
    expect(lines).toContain('Ажлаас гарсан шалтгаан: Гэр бүлийн шалтгаанаар');
  });

  it('туршлагагүй гэж сонгосон бол «Туршлагагүй» гэж бичнэ', () => {
    expect(
      fieldLines({ ...input, hasNoExperience: true, previousJobs: [] }),
    ).toContain('Ажлын туршлага: Туршлагагүй');
  });

  it('гадаад хэл бүрийн түвшин, шалгалтын оноог нэг мөрөнд бичнэ', () => {
    const lines = fieldLines(input);

    expect(lines).toContain('Англи хэл: Дунд (IELTS 6.5)');
    expect(lines).toContain('Орос хэл: -');
    expect(lines).toContain('Программ: Excel');
  });
});
