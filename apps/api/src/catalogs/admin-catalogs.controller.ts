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
  createCatalogSchema,
  reorderSchema,
  updateCatalogSchema,
} from '@cosmo/shared';
import type {
  CreateCatalogInput,
  ReorderInput,
  UpdateCatalogInput,
} from '@cosmo/shared';
import { ACCESS_TOKEN_COOKIE } from '../auth/auth.constants';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiZodBody } from '../common/api-zod-body';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CatalogsService } from './catalogs.service';

@ApiTags('Admin / Catalogs')
@ApiCookieAuth(ACCESS_TOKEN_COOKIE)
@UseGuards(JwtAuthGuard)
@Controller('admin/catalogs')
export class AdminCatalogsController {
  constructor(private readonly catalogsService: CatalogsService) {}

  @Get()
  findAll() {
    return this.catalogsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.catalogsService.findOne(id);
  }

  @Post()
  @ApiZodBody(createCatalogSchema)
  create(
    @Body(new ZodValidationPipe(createCatalogSchema))
    body: CreateCatalogInput,
  ) {
    return this.catalogsService.create(body);
  }

  @Patch('reorder')
  @HttpCode(204)
  @ApiZodBody(reorderSchema)
  async reorder(
    @Body(new ZodValidationPipe(reorderSchema)) body: ReorderInput,
  ) {
    await this.catalogsService.reorder(body.ids);
  }

  @Patch(':id')
  @ApiZodBody(updateCatalogSchema)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updateCatalogSchema))
    body: UpdateCatalogInput,
  ) {
    return this.catalogsService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.catalogsService.remove(id);
  }
}
