import { readFileSync } from 'node:fs';
import path from 'node:path';
import { BadRequestException } from '@nestjs/common';
import type { JobApplicationInput } from '@cosmo/shared';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import {
  buildApplicationSections,
  type ApplicationField,
  type ApplicationGroup,
  type ApplicationSection,
} from './application-sections';

export interface ApplicationPhoto {
  buffer: Buffer;
  mimetype: string;
}

const ASSETS_DIR = path.join(__dirname, '..', 'assets');
const FONT_REGULAR = path.join(ASSETS_DIR, 'fonts', 'Roboto-Regular.ttf');
const FONT_BOLD = path.join(ASSETS_DIR, 'fonts', 'Roboto-Bold.ttf');
const LOGO_FILE = path.join(ASSETS_DIR, 'logo-horizontal.svg');

const COLORS = {
  brand: '#1b4d7f',
  brand100: '#ebf1f7',
  brand200: '#d6e3ef',
  brand700: '#133659',
  ink: '#1f2b3d',
  ink3: '#5a6579',
  rule: '#dcdfe4',
};

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const CONTENT_BOTTOM = PAGE_HEIGHT - 64;
const COLUMN_GAP = 18;
const DEFAULT_COLUMNS = 3;

const LOGO_HEIGHT = 22;
const LOGO_VIEWBOX_HEIGHT = 105.34;

const PHOTO_WIDTH = 90;
const PHOTO_HEIGHT = 120;
const PHOTO_PIXEL_SCALE = 4;

const BAND_HEIGHT = 22;
const BAND_GAP = 2;
const SECTION_GAP = 18;
const GROUP_TITLE_HEIGHT = 22;
const ROW_PADDING = 6;
const LABEL_HEIGHT = 12;
const LABEL_SIZE = 8;
const VALUE_SIZE = 10;

function readLogoPaths() {
  const svg = readFileSync(LOGO_FILE, 'utf8');
  return [...svg.matchAll(/\sd="([^"]+)"/g)].map((match) => match[1]);
}

async function preparePhoto(photo: ApplicationPhoto) {
  try {
    return await sharp(photo.buffer)
      .rotate()
      .resize(
        PHOTO_WIDTH * PHOTO_PIXEL_SCALE,
        PHOTO_HEIGHT * PHOTO_PIXEL_SCALE,
        { fit: 'cover' },
      )
      .jpeg({ quality: 85 })
      .toBuffer();
  } catch {
    throw new BadRequestException(
      'Цээж зургийг уншиж чадсангүй. Өөр зураг оруулна уу',
    );
  }
}

function formatSubmittedAt(date: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ulaanbaatar',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );

  return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`;
}

interface Row {
  fields: ApplicationField[];
  columnWidth: number;
}

function toRows(group: ApplicationGroup): Row[] {
  const columns = group.columns ?? DEFAULT_COLUMNS;
  const columnWidth = (CONTENT_WIDTH - COLUMN_GAP * (columns - 1)) / columns;
  const rows: Row[] = [];

  for (const field of group.fields) {
    const lastRow = rows.at(-1);
    const canShareRow =
      !field.isWide &&
      lastRow !== undefined &&
      lastRow.fields.length < columns &&
      !lastRow.fields[0].isWide;

    if (canShareRow) {
      lastRow.fields.push(field);
    } else {
      rows.push({ fields: [field], columnWidth });
    }
  }

  return rows;
}

function fieldWidth(field: ApplicationField, row: Row) {
  return field.isWide ? CONTENT_WIDTH : row.columnWidth;
}

class ApplicationPdfWriter {
  private y = MARGIN;

  constructor(private readonly doc: PDFKit.PDFDocument) {
    doc.registerFont('regular', FONT_REGULAR);
    doc.registerFont('bold', FONT_BOLD);
  }

  drawHeader(fullName: string, jobTitle: string, submittedAt: string) {
    const { doc } = this;
    const scale = LOGO_HEIGHT / LOGO_VIEWBOX_HEIGHT;

    doc.save().translate(MARGIN, 40).scale(scale);
    for (const logoPath of readLogoPaths()) {
      doc.path(logoPath).fill(COLORS.brand);
    }
    doc.restore();

    doc
      .font('bold')
      .fontSize(9)
      .fillColor(COLORS.brand700)
      .text('АЖЛЫН АНКЕТ', MARGIN, 47, {
        width: CONTENT_WIDTH,
        align: 'right',
        characterSpacing: 1.2,
        lineBreak: false,
      });

    doc
      .moveTo(MARGIN, 78)
      .lineTo(MARGIN + CONTENT_WIDTH, 78)
      .lineWidth(0.75)
      .stroke(COLORS.rule);

    const textWidth = CONTENT_WIDTH - PHOTO_WIDTH - 24;
    let y = 98;

    doc.font('bold').fontSize(22).fillColor(COLORS.ink);
    doc.text(fullName, MARGIN, y, { width: textWidth });
    y += doc.heightOfString(fullName, { width: textWidth }) + 10;

    y = this.drawHeaderLine('Ажлын байр', jobTitle, y, textWidth, true);
    y = this.drawHeaderLine('Илгээсэн огноо', submittedAt, y, textWidth);

    this.y = Math.max(y, 98 + PHOTO_HEIGHT) + 26;
  }

  drawPhoto(photo: Buffer) {
    const { doc } = this;
    const x = MARGIN + CONTENT_WIDTH - PHOTO_WIDTH;
    const y = 98;

    doc.save();
    doc.roundedRect(x, y, PHOTO_WIDTH, PHOTO_HEIGHT, 6).clip();
    doc.image(photo, x, y, { width: PHOTO_WIDTH, height: PHOTO_HEIGHT });
    doc.restore();

    doc
      .roundedRect(x, y, PHOTO_WIDTH, PHOTO_HEIGHT, 6)
      .lineWidth(0.75)
      .stroke(COLORS.brand200);
  }

  drawSection(section: ApplicationSection) {
    const { doc } = this;
    const [firstGroup] = section.groups;

    this.ensureSpace(
      BAND_HEIGHT + BAND_GAP + this.groupStartHeight(firstGroup),
    );

    doc
      .roundedRect(MARGIN, this.y, CONTENT_WIDTH, BAND_HEIGHT, 4)
      .fill(COLORS.brand100);
    doc
      .font('bold')
      .fontSize(9)
      .fillColor(COLORS.brand700)
      .text(section.title.toUpperCase(), MARGIN + 12, this.y + 7, {
        characterSpacing: 0.8,
        lineBreak: false,
      });

    this.y += BAND_HEIGHT + BAND_GAP;

    for (const group of section.groups) {
      this.drawGroup(group);
    }

    this.y += SECTION_GAP;
  }

  drawFooters(caption: string) {
    const { doc } = this;
    const range = doc.bufferedPageRange();
    const y = PAGE_HEIGHT - 36;

    for (let index = 0; index < range.count; index++) {
      doc.switchToPage(range.start + index);
      doc.font('regular').fontSize(8).fillColor(COLORS.ink3);
      doc.text(caption, MARGIN, y, {
        width: CONTENT_WIDTH - 120,
        height: 10,
        ellipsis: true,
      });
      doc.text(`cosmo.mn · ${index + 1} / ${range.count}`, MARGIN, y, {
        width: CONTENT_WIDTH,
        align: 'right',
        lineBreak: false,
      });
    }
  }

  private drawHeaderLine(
    label: string,
    value: string,
    y: number,
    width: number,
    isHighlighted = false,
  ) {
    const { doc } = this;
    const valueFont = isHighlighted ? 'bold' : 'regular';
    const valueSize = isHighlighted ? 13 : VALUE_SIZE;
    const valueColor = isHighlighted ? COLORS.brand : COLORS.ink;

    doc.font('regular').fontSize(LABEL_SIZE).fillColor(COLORS.ink3);
    doc.text(label, MARGIN, y, { width, lineBreak: false });

    doc.font(valueFont).fontSize(valueSize).fillColor(valueColor);
    doc.text(value, MARGIN, y + LABEL_HEIGHT, { width });

    return y + LABEL_HEIGHT + doc.heightOfString(value, { width }) + 10;
  }

  private drawGroup(group: ApplicationGroup) {
    const { doc } = this;
    const rows = toRows(group);

    if (group.title) {
      this.ensureSpace(this.groupStartHeight(group));
      doc
        .font('bold')
        .fontSize(9.5)
        .fillColor(COLORS.brand)
        .text(group.title, MARGIN, this.y + 10, { lineBreak: false });
      this.y += GROUP_TITLE_HEIGHT;
    }

    for (const row of rows) {
      this.drawRow(row);
    }
  }

  private drawRow(row: Row) {
    const { doc } = this;
    const height = this.rowHeight(row);

    this.ensureSpace(height);

    row.fields.forEach((field, index) => {
      const x = MARGIN + index * (row.columnWidth + COLUMN_GAP);
      const width = fieldWidth(field, row);
      const top = this.y + ROW_PADDING;

      doc.font('regular').fontSize(LABEL_SIZE).fillColor(COLORS.ink3);
      doc.text(field.label, x, top, { width, lineBreak: false });

      doc.font('regular').fontSize(VALUE_SIZE).fillColor(COLORS.ink);
      doc.text(field.value, x, top + LABEL_HEIGHT, { width });

      doc
        .moveTo(x, this.y + height)
        .lineTo(x + width, this.y + height)
        .lineWidth(0.5)
        .stroke(COLORS.rule);
    });

    this.y += height;
  }

  private rowHeight(row: Row) {
    this.doc.font('regular').fontSize(VALUE_SIZE);

    const valueHeight = Math.max(
      ...row.fields.map((field) =>
        this.doc.heightOfString(field.value, {
          width: fieldWidth(field, row),
        }),
      ),
    );

    return ROW_PADDING * 2 + LABEL_HEIGHT + valueHeight;
  }

  private groupStartHeight(group: ApplicationGroup) {
    const [firstRow] = toRows(group);
    const titleHeight = group.title ? GROUP_TITLE_HEIGHT : 0;

    return titleHeight + this.rowHeight(firstRow);
  }

  private ensureSpace(height: number) {
    if (this.y + height > CONTENT_BOTTOM) {
      this.doc.addPage();
      this.y = MARGIN;
    }
  }
}

function collectPdf(doc: PDFKit.PDFDocument) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
}

export async function buildApplicationPdf(
  input: JobApplicationInput,
  jobTitle: string,
  photo: ApplicationPhoto,
  submittedAt: Date,
) {
  const fullName = `${input.lastName} ${input.firstName}`;
  const photoJpeg = await preparePhoto(photo);

  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    bufferPages: true,
    info: {
      Title: `Ажлын анкет — ${fullName}`,
      Subject: jobTitle,
      Author: 'cosmo.mn',
    },
  });
  const pdf = collectPdf(doc);
  const writer = new ApplicationPdfWriter(doc);

  writer.drawHeader(fullName, jobTitle, formatSubmittedAt(submittedAt));
  writer.drawPhoto(photoJpeg);

  for (const section of buildApplicationSections(input)) {
    writer.drawSection(section);
  }

  writer.drawFooters(`${fullName} — ${jobTitle}`);
  doc.end();

  return pdf;
}
