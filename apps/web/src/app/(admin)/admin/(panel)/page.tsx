import { redirect } from "next/navigation";
import { ADMIN_HOME_PATH } from "@/components/admin/nav";

export default function AdminIndexPage() {
  redirect(ADMIN_HOME_PATH);
}
