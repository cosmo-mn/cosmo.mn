import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AdminsModule } from './admins/admins.module';
import { AuthModule } from './auth/auth.module';
import { BrandsModule } from './brands/brands.module';
import { CatalogsModule } from './catalogs/catalogs.module';
import { AppThrottlerGuard } from './common/app-throttler.guard';
import { ContactModule } from './contact/contact.module';
import { HealthModule } from './health/health.module';
import { JobsModule } from './jobs/jobs.module';
import { MediaModule } from './media/media.module';
import { MilestonesModule } from './milestones/milestones.module';
import { NewsModule } from './news/news.module';
import { PrismaModule } from './prisma/prisma.module';
import { RetailPartnersModule } from './retail-partners/retail-partners.module';
import { SectionsModule } from './sections/sections.module';
import { SiteSettingsModule } from './site-settings/site-settings.module';
import { SlidesModule } from './slides/slides.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    HealthModule,
    AuthModule,
    AdminsModule,
    MediaModule,
    SlidesModule,
    BrandsModule,
    CatalogsModule,
    SectionsModule,
    MilestonesModule,
    NewsModule,
    JobsModule,
    RetailPartnersModule,
    SiteSettingsModule,
    ContactModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: AppThrottlerGuard }],
})
export class AppModule {}
