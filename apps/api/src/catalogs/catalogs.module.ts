import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { AdminCatalogsController } from './admin-catalogs.controller';
import { CatalogsService } from './catalogs.service';
import { PublicCatalogsController } from './public-catalogs.controller';

@Module({
  imports: [MediaModule],
  controllers: [AdminCatalogsController, PublicCatalogsController],
  providers: [CatalogsService],
})
export class CatalogsModule {}
