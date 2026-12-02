import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateWhatsappContactInput } from "@cosmo/shared";
import { api } from "@/lib/api";
import type { WhatsappContact } from "@/lib/types";
import { useReorder } from "./reorder";
import { useToggle } from "./toggle";

const contactsPath = "/admin/whatsapp-contacts";
const contactsQueryKey = ["whatsapp-contacts"];

export function useWhatsappContacts() {
  return useQuery({
    queryKey: contactsQueryKey,
    queryFn: () => api<WhatsappContact[]>(contactsPath),
  });
}

export function useSaveWhatsappContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id?: number;
      input: CreateWhatsappContactInput;
    }) =>
      id
        ? api<WhatsappContact>(`${contactsPath}/${id}`, {
            method: "PATCH",
            body: input,
          })
        : api<WhatsappContact>(contactsPath, {
            method: "POST",
            body: input,
          }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: contactsQueryKey }),
  });
}

export function useDeleteWhatsappContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      api<void>(`${contactsPath}/${id}`, { method: "DELETE" }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: contactsQueryKey }),
  });
}

export function useToggleWhatsappContact() {
  return useToggle<WhatsappContact>(contactsQueryKey, contactsPath);
}

export function useReorderWhatsappContacts() {
  return useReorder<WhatsappContact>(
    contactsQueryKey,
    `${contactsPath}/reorder`,
  );
}
