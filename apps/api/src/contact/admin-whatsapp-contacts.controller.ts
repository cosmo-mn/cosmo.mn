import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import {
  createWhatsappContactSchema,
  reorderSchema,
  updateWhatsappContactSchema,
} from '@cosmo/shared';
import type {
  CreateWhatsappContactInput,
  ReorderInput,
  UpdateWhatsappContactInput,
} from '@cosmo/shared';
import { ACCESS_TOKEN_COOKIE } from '../auth/auth.constants';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiZodBody } from '../common/api-zod-body';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { WhatsappContactsService } from './whatsapp-contacts.service';

@ApiTags('Admin / WhatsApp contacts')
@ApiCookieAuth(ACCESS_TOKEN_COOKIE)
@UseGuards(JwtAuthGuard)
@Controller('admin/whatsapp-contacts')
export class AdminWhatsappContactsController {
  constructor(
    private readonly whatsappContactsService: WhatsappContactsService,
  ) {}

  @Get()
  findAll() {
    return this.whatsappContactsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.whatsappContactsService.findOne(id);
  }

  @Post()
  @ApiZodBody(createWhatsappContactSchema)
  create(
    @Body(new ZodValidationPipe(createWhatsappContactSchema))
    body: CreateWhatsappContactInput,
  ) {
    return this.whatsappContactsService.create(body);
  }

  @Patch('reorder')
  @HttpCode(204)
  @ApiZodBody(reorderSchema)
  async reorder(
    @Body(new ZodValidationPipe(reorderSchema)) body: ReorderInput,
  ) {
    await this.whatsappContactsService.reorder(body.ids);
  }

  @Patch(':id')
  @ApiZodBody(updateWhatsappContactSchema)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updateWhatsappContactSchema))
    body: UpdateWhatsappContactInput,
  ) {
    return this.whatsappContactsService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.whatsappContactsService.remove(id);
  }
}
