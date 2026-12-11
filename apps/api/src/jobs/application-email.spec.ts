import type { CvApplicationInput } from '@cosmo/shared';
import { jobApplicationInput as input } from '../../test/helpers/job-application-input';
import { buildApplicationEmail, buildCvEmail } from './application-email';

describe('buildApplicationEmail', () => {
  const pdf = Buffer.from('%PDF-1.3');

  it('хүний нөөцийн имэйл рүү ажлын байр, нэртэй гарчигтай илгээнэ', () => {
    const email = buildApplicationEmail(
      input,
      'Борлуулалтын төлөөлөгч',
      pdf,
      'hr@cosmo.mn',
    );

    expect(email.to).toBe('hr@cosmo.mn');
    expect(email.subject).toBe(
      '[cosmo.mn вэбсайт] Анкет: Борлуулалтын төлөөлөгч — Батын Болд',
    );
  });

  it('анкетыг нэр, утастай PDF файлаар хавсаргана', () => {
    const email = buildApplicationEmail(input, 'Нярав', pdf, 'hr@cosmo.mn');

    expect(email.attachments).toEqual([
      { filename: 'Анкет-Батын-Болд-88093511.pdf', content: pdf },
    ]);
  });

  it('файлын нэрээс тусгай тэмдэгтийг хасна', () => {
    const email = buildApplicationEmail(
      { ...input, lastName: 'Бат/Эрдэнэ', firstName: '<Болд>' },
      'Нярав',
      pdf,
      'hr@cosmo.mn',
    );

    expect(email.attachments?.[0].filename).toBe(
      'Анкет-Бат-Эрдэнэ-Болд-88093511.pdf',
    );
  });

  it('имэйлийн биед нэр, утас, PDF-ийн тухай товч бичнэ', () => {
    const { text } = buildApplicationEmail(input, 'Нярав', pdf, 'hr@cosmo.mn');

    expect(text).toContain('«Нярав» ажлын байранд шинэ анкет ирлээ.');
    expect(text).toContain('Нэр: Батын Болд');
    expect(text).toContain('Утас: 8809 3511');
    expect(text).toContain('PDF хавсралтад байна');
    expect(text).toContain('Сайтын хэл: MN');
  });

  it('имэйл байвал хариуг горилогч руу чиглүүлнэ', () => {
    const withoutEmail = buildApplicationEmail(
      input,
      'Нярав',
      pdf,
      'hr@cosmo.mn',
    );
    const withEmail = buildApplicationEmail(
      { ...input, email: 'bold@example.com' },
      'Нярав',
      pdf,
      'hr@cosmo.mn',
    );

    expect(withoutEmail.replyTo).toBeUndefined();
    expect(withEmail.replyTo).toBe('bold@example.com');
  });

  it('нэрэн дэх мөр шилжилтийг арилгаж гарчгийг нэг мөр болгоно', () => {
    const email = buildApplicationEmail(
      { ...input, firstName: 'Болд\r\nBcc: x@y.z' },
      'Нярав',
      pdf,
      'hr@cosmo.mn',
    );

    expect(email.subject).not.toMatch(/[\r\n]/);
  });

  it('горилогчийн бичсэн HTML-ийг escape хийнэ', () => {
    const email = buildApplicationEmail(
      { ...input, lastName: '<script>alert(1)</script>' },
      'Нярав',
      pdf,
      'hr@cosmo.mn',
    );

    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('&lt;script&gt;');
  });
});

describe('buildCvEmail', () => {
  const cv = { buffer: Buffer.from('%PDF-1.4'), extension: '.pdf' as const };
  const cvInput: CvApplicationInput = {
    locale: 'en',
    name: 'Батын Болд',
    phone: '88093511',
    email: 'bold@example.com',
  };

  it('CV-г хавсаргаж, хариуг горилогч руу чиглүүлнэ', () => {
    const email = buildCvEmail(cvInput, 'Нягтлан', cv, 'hr@cosmo.mn');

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
      { ...cvInput, name: '<b>Болд</b>' },
      'Нягтлан',
      cv,
      'hr@cosmo.mn',
    );

    expect(email.html).not.toContain('<b>Болд</b>');
    expect(email.html).toContain('&lt;b&gt;Болд&lt;/b&gt;');
  });
});
