import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateCatalogInput } from "@cosmo/shared";
import { api } from "@/lib/api";
import type { Catalog } from "@/lib/types";
import { useReorder } from "./reorder";
import { useToggle } from "./toggle";

export const catalogsQueryKey = ["catalogs"];

export function useCatalogs() {
  return useQuery({
    queryKey: catalogsQueryKey,
    queryFn: () => api<Catalog[]>("/admin/catalogs"),
  });
}

export function useSaveCatalog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: CreateCatalogInput }) =>
      id
        ? api<Catalog>(`/admin/catalogs/${id}`, {
            method: "PATCH",
            body: input,
          })
        : api<Catalog>("/admin/catalogs", {
            method: "POST",
            body: input,
          }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: catalogsQueryKey }),
  });
}

export function useToggleCatalog() {
  return useToggle<Catalog>(catalogsQueryKey, "/admin/catalogs");
}

export function useDeleteCatalog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      api<void>(`/admin/catalogs/${id}`, { method: "DELETE" }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: catalogsQueryKey }),
  });
}

export function useReorderCatalogs() {
  return useReorder<Catalog>(catalogsQueryKey, "/admin/catalogs/reorder");
}
