import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DEFAULT_LOCALE } from '@cosmo/shared';
import type {
  CreateCatalogInput,
  Locale,
  UpdateCatalogInput,
} from '@cosmo/shared';
import { pickTranslation } from '../common/pick-translation';
import { Prisma } from '../generated/prisma/client';
import { MediaService } from '../media/media.service';
import { PrismaService } from '../prisma/prisma.service';

const catalogInclude = {
  file: true,
  translations: true,
} satisfies Prisma.CatalogInclude;

@Injectable()
export class CatalogsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mediaService: MediaService,
  ) {}

  findAll() {
    return this.prisma.catalog.findMany({
      orderBy: { order: 'asc' },
      include: catalogInclude,
    });
  }

  async findVisible(locale: Locale) {
    const catalogs = await this.prisma.catalog.findMany({
      where: { isVisible: true },
      orderBy: { order: 'asc' },
      include: catalogInclude,
    });

    return catalogs.map((catalog) => {
      const translation = pickTranslation(catalog.translations, locale);
      const fallback = pickTranslation(catalog.translations, DEFAULT_LOCALE);

      return {
        id: catalog.id,
        title: translation?.title || fallback?.title || '',
        fileUrl: catalog.file.url,
        fileSize: catalog.file.size,
      };
    });
  }

  async findOne(id: number) {
    const catalog = await this.prisma.catalog.findUnique({
      where: { id },
      include: catalogInclude,
    });

    if (!catalog) {
      throw new NotFoundException('Каталог олдсонгүй');
    }

    return catalog;
  }

  async create(input: CreateCatalogInput) {
    await this.ensurePdf(input.fileId);

    const lastCatalog = await this.prisma.catalog.findFirst({
      orderBy: { order: 'desc' },
    });
    const nextOrder = lastCatalog ? lastCatalog.order + 1 : 0;

    return this.prisma.catalog.create({
      data: {
        fileId: input.fileId,
        isVisible: input.isVisible,
        order: nextOrder,
        translations: { create: input.translations },
      },
      include: catalogInclude,
    });
  }

  async update(id: number, input: UpdateCatalogInput) {
    const catalog = await this.findOne(id);

    if (input.fileId !== undefined) {
      await this.ensurePdf(input.fileId);
    }

    const { translations, ...fields } = input;
    const data: Prisma.CatalogUncheckedUpdateInput = { ...fields };

    if (translations) {
      data.translations = { deleteMany: {}, create: translations };
    }

    const updated = await this.prisma.catalog.update({
      where: { id },
      data,
      include: catalogInclude,
    });

    await this.mediaService.removeUnused([catalog.fileId]);
    return updated;
  }

  async reorder(ids: number[]) {
    await this.prisma.$transaction(async (tx) => {
      for (const [index, id] of ids.entries()) {
        await tx.catalog.update({
          where: { id },
          data: { order: index },
        });
      }
    });
  }

  async remove(id: number) {
    const catalog = await this.findOne(id);
    await this.prisma.catalog.delete({ where: { id } });
    await this.mediaService.removeUnused([catalog.fileId]);
  }

  private async ensurePdf(fileId: number) {
    const file = await this.prisma.media.findUnique({ where: { id: fileId } });

    if (file?.type !== 'DOCUMENT') {
      throw new BadRequestException('PDF файл оруулна уу');
    }
  }
}
