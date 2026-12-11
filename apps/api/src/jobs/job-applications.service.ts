import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  CV_FILE_EXTENSIONS,
  cvApplicationSchema,
  DEFAULT_LOCALE,
  jobApplicationSchema,
  PHOTO_MIME_TYPES,
} from '@cosmo/shared';
import type { CvFileExtension } from '@cosmo/shared';
import { pickTranslation } from '../common/pick-translation';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { MailService } from '../mail/mail.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  buildApplicationEmail,
  buildCvEmail,
  type ApplicationCv,
} from './application-email';
import { buildApplicationPdf, type ApplicationPhoto } from './application-pdf';
import { openJobsWhere } from './jobs.service';

export interface CvUpload {
  buffer: Buffer;
  originalname: string;
}

const applicationPipe = new ZodValidationPipe(jobApplicationSchema);
const cvApplicationPipe = new ZodValidationPipe(cvApplicationSchema);

const CV_FILE_SIGNATURES: Record<CvFileExtension, string> = {
  '.pdf': '25504446',
  '.doc': 'd0cf11e0',
  '.docx': '504b0304',
};

function parseData(data: string | undefined): unknown {
  if (!data) {
    throw new BadRequestException('Анкетын мэдээлэл ирсэнгүй');
  }

  try {
    return JSON.parse(data);
  } catch {
    throw new BadRequestException('Анкетын мэдээлэл буруу байна');
  }
}

function assertPhoto(
  photo: ApplicationPhoto | undefined,
): asserts photo is ApplicationPhoto {
  if (!photo) {
    throw new BadRequestException('Цээж зураг оруулна уу');
  }

  if (!(PHOTO_MIME_TYPES as readonly string[]).includes(photo.mimetype)) {
    throw new BadRequestException('Цээж зураг JPG эсвэл PNG байх ёстой');
  }
}

function readCv(cv: CvUpload | undefined): ApplicationCv {
  if (!cv) {
    throw new BadRequestException('CV файлаа оруулна уу');
  }

  const name = cv.originalname.toLowerCase();
  const extension = CV_FILE_EXTENSIONS.find((item) => name.endsWith(item));
  const signature = cv.buffer.subarray(0, 4).toString('hex');

  if (!extension || signature !== CV_FILE_SIGNATURES[extension]) {
    throw new BadRequestException('CV нь PDF эсвэл Word файл байх ёстой');
  }

  return { buffer: cv.buffer, extension };
}

@Injectable()
export class JobApplicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  async apply(
    slug: string,
    data: string | undefined,
    photo: ApplicationPhoto | undefined,
  ) {
    const input = applicationPipe.transform(parseData(data));
    assertPhoto(photo);

    const jobTitle = await this.findOpenJobTitle(slug);
    const recipient = await this.findRecipient();
    const pdf = await buildApplicationPdf(input, jobTitle, photo, new Date());

    await this.mailService.send(
      buildApplicationEmail(input, jobTitle, pdf, recipient),
    );
  }

  async sendCv(
    slug: string,
    data: string | undefined,
    cv: CvUpload | undefined,
  ) {
    const input = cvApplicationPipe.transform(parseData(data));
    const file = readCv(cv);

    const jobTitle = await this.findOpenJobTitle(slug);
    const recipient = await this.findRecipient();

    await this.mailService.send(buildCvEmail(input, jobTitle, file, recipient));
  }

  private async findOpenJobTitle(slug: string) {
    const job = await this.prisma.jobPosting.findFirst({
      where: { slug, ...openJobsWhere(new Date()) },
      include: { translations: true },
    });

    if (!job) {
      throw new NotFoundException('Энэ ажлын байранд анкет авахгүй байна');
    }

    return pickTranslation(job.translations, DEFAULT_LOCALE)?.title ?? job.slug;
  }

  private async findRecipient() {
    const setting = await this.prisma.siteSetting.findUnique({
      where: { id: 1 },
    });
    const recipient = setting?.hrEmail ?? setting?.email;

    if (!recipient) {
      throw new ServiceUnavailableException(
        'Анкет хүлээн авах имэйл тохируулаагүй байна',
      );
    }

    return recipient;
  }
}
