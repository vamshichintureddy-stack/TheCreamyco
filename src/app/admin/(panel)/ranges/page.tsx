"use client";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { Pill } from "@/components/admin/ui";

export default function Ranges() {
  return (
    <AdminCrud
      resource="categories"
      title="Flavour ranges"
      sub="The groups your flavours are listed under on the website. Choose a flavour's range on its product page."
      createLabel="Add range"
      defaults={{ name: "", slug: "", description: "", order: 0, active: true }}
      fields={[
        { name: "name", label: "Range name", required: true },
        { name: "slug", label: "Short code", help: "Lowercase letters, numbers and hyphens. Don't change it once flavours use it.", required: true },
        { name: "description", label: "One-line description", type: "textarea" },
        { name: "order", label: "Sort order", type: "number" },
        { name: "active", label: "Shown", type: "checkbox", help: "Show on the website" },
      ]}
      columns={[
        { key: "name", label: "Range" },
        { key: "description", label: "Description" },
        { key: "order", label: "Order" },
        { key: "active", label: "Shown", render: (r) => <Pill v={r.active} /> },
      ]}
    />
  );
}
