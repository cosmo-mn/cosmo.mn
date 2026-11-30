import { Controller, Get, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { LOCALES, localeSchema } from '@cosmo/shared';
import type { Locale } from '@cosmo/shared';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CatalogsService } from './catalogs.service';

@ApiTags('Public / Catalogs')
@Controller('public/catalogs')
export class PublicCatalogsController {
  constructor(private readonly catalogsService: CatalogsService) {}

  @Get()
  @ApiQuery({ name: 'locale', enum: LOCALES, required: false })
  findVisible(
    @Query('locale', new ZodValidationPipe(localeSchema)) locale: Locale,
  ) {
    return this.catalogsService.findVisible(locale);
  }
}
