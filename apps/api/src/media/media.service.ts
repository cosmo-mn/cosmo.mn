import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  DOCUMENT_MIME_TYPES,
  IMAGE_MIME_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_VIDEO_SIZE_BYTES,
  VIDEO_MIME_TYPES,
} from '@cosmo/shared';
import type { AdminMediaQuery, UpdateMediaFrameInput } from '@cosmo/shared';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MediaUsageService } from './media-usage.service';
import { StorageService } from './storage.service';
import { clearLogoUrl } from './logo-image';

export interface UploadedFileData {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

const MAX_IMAGE_DIMENSION = 2000;

const VIDEO_EXTENSIONS: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

function isImage(mimeType: string) {
  return (IMAGE_MIME_TYPES as readonly string[]).includes(mimeType);
}

function isVideo(mimeType: string) {
  return (VIDEO_MIME_TYPES as readonly string[]).includes(mimeType);
}

function isDocument(mimeType: string) {
  return (DOCUMENT_MIME_TYPES as readonly string[]).includes(mimeType);
}

function hasPdfSignature(buffer: Buffer) {
  return buffer.subarray(0, 5).toString('latin1') === '%PDF-';
}

function decodeFileName(name: string) {
  return Buffer.from(name, 'latin1').toString('utf8');
}

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly mediaUsageService: MediaUsageService,
  ) {}

  async findAll(query: AdminMediaQuery) {
    const where: Prisma.MediaWhereInput = {
      type: query.type ?? { in: ['IMAGE', 'VIDEO'] },
    };

    const [items, total] = await Promise.all([
      this.prisma.media.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.media.count({ where }),
    ]);

    return { items, total, page: query.page, limit: query.limit };
  }

  upload(file: UploadedFileData) {
    if (isImage(file.mimetype)) {
      return this.saveImage(file);
    }

    if (isVideo(file.mimetype)) {
      return this.saveVideo(file);
    }

    if (isDocument(file.mimetype)) {
      return this.saveDocument(file);
    }

    throw new BadRequestException(
      'Зөвхөн JPG, PNG, WEBP зураг, MP4, WEBM видео эсвэл PDF файл оруулна уу',
    );
  }

  async updateFrame(id: number, input: UpdateMediaFrameInput) {
    await this.findOne(id);
    return this.prisma.media.update({ where: { id }, data: input });
  }

  async findUsages(id: number) {
    const media = await this.findOne(id);
    return this.mediaUsageService.findUsages(media);
  }

  async remove(id: number) {
    const media = await this.findOne(id);
    const usages = await this.mediaUsageService.findUsages(media);

    if (usages.length > 0) {
      throw new ConflictException({
        statusCode: 409,
        message: 'Энэ файл ашиглагдаж байгаа тул устгах боломжгүй',
        usages,
      });
    }

    await this.deleteMedia(media);
  }

  async removeUnused(ids: Array<number | null>, urls: string[] = []) {
    const mediaWithUrls =
      urls.length === 0
        ? []
        : await this.prisma.media.findMany({
            where: { url: { in: urls } },
            select: { id: true },
          });
    const candidateIds = new Set([
      ...ids,
      ...mediaWithUrls.map((media) => media.id),
    ]);

    for (const id of candidateIds) {
      if (id === null) {
        continue;
      }

      try {
        await this.removeIfUnused(id);
      } catch (error) {
        this.logger.warn(`Ашиглагдахгүй болсон файлыг (${id}) устгаж чадсангүй`);
        this.logger.warn(error);
      }
    }
  }

  private async removeIfUnused(id: number) {
    const media = await this.prisma.media.findUnique({ where: { id } });

    if (!media) {
      return;
    }

    const usages = await this.mediaUsageService.findUsages(media);

    if (usages.length === 0) {
      await this.deleteMedia(media);
    }
  }

  private async deleteMedia(media: { id: number; url: string; type: string }) {
    await this.prisma.media.delete({ where: { id: media.id } });
    await this.storage.remove(media.url);

    if (media.type === 'IMAGE') {
      await this.storage.remove(clearLogoUrl(media.url));
    }
  }

  private async findOne(id: number) {
    const media = await this.prisma.media.findUnique({ where: { id } });

    if (!media) {
      throw new NotFoundException('Файл олдсонгүй');
    }

    return media;
  }

  private async saveImage(file: UploadedFileData) {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new BadRequestException('Зургийн хэмжээ 10MB-аас ихгүй байна');
    }

    const { data, info } = await this.convertToWebp(file.buffer);
    const url = await this.storage.save(`images/${randomUUID()}.webp`, data);

    return this.prisma.media.create({
      data: {
        type: 'IMAGE',
        url,
        originalName: decodeFileName(file.originalname),
        mimeType: 'image/webp',
        size: info.size,
        width: info.width,
        height: info.height,
      },
    });
  }

  private async saveVideo(file: UploadedFileData) {
    if (file.size > MAX_VIDEO_SIZE_BYTES) {
      throw new BadRequestException('Видеоны хэмжээ 50MB-аас ихгүй байна');
    }

    const extension = VIDEO_EXTENSIONS[file.mimetype];
    const url = await this.storage.save(
      `videos/${randomUUID()}.${extension}`,
      file.buffer,
    );

    return this.prisma.media.create({
      data: {
        type: 'VIDEO',
        url,
        originalName: decodeFileName(file.originalname),
        mimeType: file.mimetype,
        size: file.size,
      },
    });
  }

  private async saveDocument(file: UploadedFileData) {
    if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
      throw new BadRequestException('PDF файлын хэмжээ 60MB-аас ихгүй байна');
    }

    if (!hasPdfSignature(file.buffer)) {
      throw new BadRequestException('PDF файлыг уншиж чадсангүй');
    }

    const url = await this.storage.save(
      `documents/${randomUUID()}.pdf`,
      file.buffer,
    );

    return this.prisma.media.create({
      data: {
        type: 'DOCUMENT',
        url,
        originalName: decodeFileName(file.originalname),
        mimeType: 'application/pdf',
        size: file.size,
      },
    });
  }

  private async convertToWebp(buffer: Buffer) {
    try {
      return await sharp(buffer)
        .rotate()
        .resize({
          width: MAX_IMAGE_DIMENSION,
          height: MAX_IMAGE_DIMENSION,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw new BadRequestException('Зургийг уншиж чадсангүй');
    }
  }
}
