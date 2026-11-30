import type { Metadata } from "next";
import { BrandsList } from "@/components/admin/brands/brands-list";
import { CatalogsPanel } from "@/components/admin/brands/catalogs-panel";

export const metadata: Metadata = { title: "Брэндүүд" };

export default function BrandsPage() {
  return (
    <div className="grid gap-12">
      <BrandsList />
      <CatalogsPanel />
    </div>
  );
}
