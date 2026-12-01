"use client";

import { FileText, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ContentList } from "@/components/admin/content-list";
import { PanelHeader } from "@/components/admin/panel-header";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/format";
import {
  useCatalogs,
  useDeleteCatalog,
  useReorderCatalogs,
  useToggleCatalog,
} from "@/lib/queries/catalogs";
import { pickDefaultTranslation } from "@/lib/translations";
import type { Catalog } from "@/lib/types";
import { CatalogFormDialog } from "./catalog-form-dialog";

export function CatalogsPanel() {
  const catalogs = useCatalogs();
  const toggleCatalog = useToggleCatalog();
  const deleteCatalog = useDeleteCatalog();
  const reorderCatalogs = useReorderCatalogs();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCatalog, setEditingCatalog] = useState<Catalog | null>(null);
  const [deletingCatalog, setDeletingCatalog] = useState<Catalog | null>(null);

  const openForm = (catalog: Catalog | null) => {
    setEditingCatalog(catalog);
    setIsFormOpen(true);
  };

  const confirmDelete = () => {
    if (!deletingCatalog) {
      return;
    }

    deleteCatalog.mutate(deletingCatalog.id, {
      onSuccess: () => {
        toast.success("Каталог устгагдлаа");
        setDeletingCatalog(null);
      },
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <section className="grid gap-4">
      <PanelHeader
        title="Каталог"
        description="Сайтын цэсний «Каталог» товчинд энэ дарааллаар харагдана. Дарахад PDF нь ном шиг эргүүлдэг цонхонд нээгдэнэ."
        action={
          <Button onClick={() => openForm(null)}>
            <Plus />
            Каталог нэмэх
          </Button>
        }
      />

      <ContentList
        items={catalogs.data}
        emptyText="Одоогоор каталог алга. Каталог байхгүй үед цэсэнд «Каталог» товч харагдахгүй."
        view={(catalog) => ({
          thumbnail: (
            <div className="flex aspect-square items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <FileText className="size-6" />
            </div>
          ),
          title: pickDefaultTranslation(catalog.translations)?.title ?? "",
          subtitle: `${catalog.file.originalName} · ${formatBytes(catalog.file.size)}`,
          isVisible: catalog.isVisible,
        })}
        onEdit={openForm}
        onDelete={setDeletingCatalog}
        onToggleVisible={(catalog, isVisible) =>
          toggleCatalog.mutate(
            { id: catalog.id, patch: { isVisible } },
            { onError: (error) => toast.error(error.message) },
          )
        }
        onReorder={(items) =>
          reorderCatalogs.mutate(items, {
            onError: (error) => toast.error(error.message),
          })
        }
      />

      <CatalogFormDialog
        catalog={editingCatalog}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
      />

      <ConfirmDialog
        open={deletingCatalog !== null}
        onOpenChange={(open) => !open && setDeletingCatalog(null)}
        title="Каталогийг устгах уу?"
        description="Каталог сайтын цэснээс арилж, PDF файл нь серверээс устна. Түр нуух бол «Харагдана» товчийг унтраана уу."
        isPending={deleteCatalog.isPending}
        onConfirm={confirmDelete}
      />
    </section>
  );
}
