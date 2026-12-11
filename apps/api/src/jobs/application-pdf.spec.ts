import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import { jobApplicationInput as input } from '../../test/helpers/job-application-input';
import { buildApplicationPdf } from './application-pdf';

async function createPhoto() {
  const buffer = await sharp({
    create: { width: 300, height: 400, channels: 3, background: '#84abce' },
  })
    .jpeg()
    .toBuffer();

  return { buffer, mimetype: 'image/jpeg' };
}

function pageCount(pdf: Buffer) {
  return pdf.toString('latin1').match(/\/Type \/Page\b(?!s)/g)?.length ?? 0;
}

describe('buildApplicationPdf', () => {
  it('анкетыг PDF файл болгоно', async () => {
    const pdf = await buildApplicationPdf(
      input,
      'Нярав',
      await createPhoto(),
      new Date('2026-12-11T07:30:00Z'),
    );

    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pageCount(pdf)).toBeGreaterThanOrEqual(1);
  });

  it('мэдээлэл ихтэй анкетыг дараагийн хуудсанд үргэлжлүүлнэ', async () => {
    const training = input.trainings[0];
    const job = {
      ...input.previousJobs[0],
      to: '2023.06',
      isCurrent: false,
      leaveReason: 'Гэр бүлийн шалтгаанаар',
    };

    const pdf = await buildApplicationPdf(
      {
        ...input,
        trainings: [training, training, training],
        previousJobs: [job, job],
      },
      'Нярав',
      await createPhoto(),
      new Date(),
    );

    expect(pageCount(pdf)).toBe(2);
  });

  it('уншигдахгүй зурагтай бол алдааны мессеж өгнө', async () => {
    const photo = {
      buffer: Buffer.from('not an image'),
      mimetype: 'image/jpeg',
    };

    await expect(
      buildApplicationPdf(input, 'Нярав', photo, new Date()),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
