"use client";

import { MessageCircle, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ContentList } from "@/components/admin/content-list";
import { PanelHeader } from "@/components/admin/panel-header";
import { Button } from "@/components/ui/button";
import {
  useDeleteWhatsappContact,
  useReorderWhatsappContacts,
  useToggleWhatsappContact,
  useWhatsappContacts,
} from "@/lib/queries/whatsapp-contacts";
import { pickDefaultTranslation } from "@/lib/translations";
import type { WhatsappContact } from "@/lib/types";
import { WhatsappContactFormDialog } from "./whatsapp-contact-form-dialog";

function WhatsappIcon() {
  return (
    <div className="flex aspect-video items-center justify-center rounded-lg bg-muted text-muted-foreground">
      <MessageCircle className="size-4" />
    </div>
  );
}

interface WhatsappContactsPanelProps {
  step: number;
}

export function WhatsappContactsPanel({ step }: WhatsappContactsPanelProps) {
  const contacts = useWhatsappContacts();
  const toggleContact = useToggleWhatsappContact();
  const deleteContact = useDeleteWhatsappContact();
  const reorderContacts = useReorderWhatsappContacts();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<WhatsappContact | null>(
    null,
  );
  const [deletingContact, setDeletingContact] =
    useState<WhatsappContact | null>(null);

  const openForm = (contact: WhatsappContact | null) => {
    setEditingContact(contact);
    setIsFormOpen(true);
  };

  const confirmDelete = () => {
    if (!deletingContact) {
      return;
    }

    deleteContact.mutate(deletingContact.id, {
      onSuccess: () => {
        toast.success("WhatsApp дугаар устгагдлаа");
        setDeletingContact(null);
      },
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <section className="grid gap-4">
      <PanelHeader
        step={step}
        title="WhatsApp дугаарууд"
        description="Сайтын дээд цэсэнд WhatsApp дүрс гарна. Ганц дугаартай бол дарахад шууд чат нээгдэнэ, олон бол албадын нэрээр жагсаалт гарна. Дугаар байхгүй бол дүрс харагдахгүй."
        action={
          <Button onClick={() => openForm(null)}>
            <Plus />
            Дугаар нэмэх
          </Button>
        }
      />

      <ContentList
        items={contacts.data}
        emptyText="Одоогоор WhatsApp дугаар алга. Сайт дээр WhatsApp дүрс харагдахгүй."
        visibilityLabels={{ on: "Сайт дээр", off: "Нуугдсан" }}
        view={(contact) => ({
          thumbnail: <WhatsappIcon />,
          title: pickDefaultTranslation(contact.translations)?.name ?? "Нэргүй",
          subtitle: contact.number,
          isVisible: contact.isActive,
        })}
        onEdit={openForm}
        onDelete={setDeletingContact}
        onToggleVisible={(contact, isActive) =>
          toggleContact.mutate(
            { id: contact.id, patch: { isActive } },
            { onError: (error) => toast.error(error.message) },
          )
        }
        onReorder={(items) =>
          reorderContacts.mutate(items, {
            onError: (error) => toast.error(error.message),
          })
        }
      />

      <WhatsappContactFormDialog
        contact={editingContact}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
      />

      <ConfirmDialog
        open={deletingContact !== null}
        onOpenChange={(open) => !open && setDeletingContact(null)}
        title="WhatsApp дугаарыг устгах уу?"
        description="Дугаар сайтын жагсаалтаас бүрмөсөн хасагдана. Түр нуух бол «Сайт дээр» товчийг унтраана уу."
        isPending={deleteContact.isPending}
        onConfirm={confirmDelete}
      />
    </section>
  );
}
