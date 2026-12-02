import { Injectable, NotFoundException } from '@nestjs/common';
import {
  type CreateWhatsappContactInput,
  type Locale,
  type UpdateWhatsappContactInput,
  whatsappDigits,
} from '@cosmo/shared';
import { pickTranslation } from '../common/pick-translation';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const contactInclude = {
  translations: true,
} satisfies Prisma.WhatsappContactInclude;

@Injectable()
export class WhatsappContactsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.whatsappContact.findMany({
      orderBy: { order: 'asc' },
      include: contactInclude,
    });
  }

  async findOne(id: number) {
    const contact = await this.prisma.whatsappContact.findUnique({
      where: { id },
      include: contactInclude,
    });

    if (!contact) {
      throw new NotFoundException('WhatsApp дугаар олдсонгүй');
    }

    return contact;
  }

  async create(input: CreateWhatsappContactInput) {
    const lastContact = await this.prisma.whatsappContact.findFirst({
      orderBy: { order: 'desc' },
    });
    const nextOrder = lastContact ? lastContact.order + 1 : 0;

    return this.prisma.whatsappContact.create({
      data: {
        number: input.number,
        isActive: input.isActive,
        order: nextOrder,
        translations: { create: input.translations },
      },
      include: contactInclude,
    });
  }

  async update(id: number, input: UpdateWhatsappContactInput) {
    await this.findOne(id);

    const { translations, ...fields } = input;
    const data: Prisma.WhatsappContactUpdateInput = { ...fields };

    if (translations) {
      data.translations = {
        deleteMany: {},
        create: translations,
      };
    }

    return this.prisma.whatsappContact.update({
      where: { id },
      data,
      include: contactInclude,
    });
  }

  async reorder(ids: number[]) {
    await this.prisma.$transaction(async (tx) => {
      for (const [index, id] of ids.entries()) {
        await tx.whatsappContact.update({
          where: { id },
          data: { order: index },
        });
      }
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.whatsappContact.delete({ where: { id } });
  }

  async findActive(locale: Locale) {
    const contacts = await this.prisma.whatsappContact.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      include: contactInclude,
    });

    return contacts.map((contact) => ({
      id: contact.id,
      name: pickTranslation(contact.translations, locale)?.name ?? '',
      number: contact.number,
      url: `https://wa.me/${whatsappDigits(contact.number)}`,
    }));
  }
}
