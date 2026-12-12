"use client";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { Pill } from "@/components/admin/ui";

export default function Catalogues() {
  return (
    <AdminCrud
      resource="catalogues"
      title="Catalogues"
      sub="The most recently updated published document of each type is used for the website's download links."
      createLabel="Add document"
      defaults={{ title: "", kind: "product", url: "", published: false }}
      fields={[
        { name: "title", label: "Title (e.g. Product Catalogue 2026)" },
        { name: "kind", label: "Type", type: "select", options: ["product", "wholesale", "pricelist", "other"] },
        { name: "url", label: "PDF", type: "media", folder: "catalogues", multiple: false, accept: "application/pdf" },
        { name: "published", label: "Published", type: "checkbox" },
      ]}
      columns={[
        { key: "title", label: "Title" },
        { key: "kind", label: "Type" },
        { key: "url", label: "File", render: (r) => <a href={r.url} target="_blank" rel="noreferrer" className="text-xs underline">Open</a> },
        { key: "updatedAt", label: "Updated", render: (r) => new Date(r.updatedAt).toLocaleDateString("en-IN") },
        { key: "published", label: "Published", render: (r) => <Pill v={r.published} /> },
      ]}
    />
  );
}
