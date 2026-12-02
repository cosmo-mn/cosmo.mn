import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module';
import { AdminContactDepartmentsController } from './admin-contact-departments.controller';
import { AdminWhatsappContactsController } from './admin-whatsapp-contacts.controller';
import { ContactDepartmentsService } from './contact-departments.service';
import { ContactService } from './contact.service';
import { PublicContactController } from './public-contact.controller';
import { WhatsappContactsService } from './whatsapp-contacts.service';

@Module({
  imports: [MailModule],
  controllers: [
    AdminContactDepartmentsController,
    AdminWhatsappContactsController,
    PublicContactController,
  ],
  providers: [
    ContactService,
    ContactDepartmentsService,
    WhatsappContactsService,
  ],
})
export class ContactModule {}
