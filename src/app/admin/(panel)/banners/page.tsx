"use client";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { Pill } from "@/components/admin/ui";

export default function Banners() {
  return (
    <AdminCrud
      resource="banners"
      title="Homepage banners"
      sub="Active banners take the top of the homepage. With none active, the standard banner shows. Two or more take turns."
      createLabel="Add banner"
      defaults={{ title: "", text: "", order: 0, active: false }}
      fields={[
        { name: "title", label: "Heading", required: true, full: true },
        { name: "text", label: "Short text", type: "textarea" },
        { name: "image", label: "Photo (wide, about 2000 x 1100)", type: "media", folder: "banners", multiple: false },
        { name: "mobileImage", label: "Phone photo (tall, optional)", type: "media", folder: "banners", multiple: false },
        { name: "buttonLabel", label: "Extra button text (optional)" },
        { name: "buttonLink", label: "Extra button link, such as /products" },
        { name: "startsAt", label: "Show from (optional)", type: "date" },
        { name: "endsAt", label: "Show until (optional)", type: "date" },
        { name: "order", label: "Sort order", type: "number" },
        { name: "active", label: "Active", type: "checkbox", help: "Show on the homepage" },
      ]}
      columns={[
        { key: "title", label: "Heading" },
        // eslint-disable-next-line @next/next/no-img-element
        { key: "image", label: "Photo", render: (r) => (r.image ? <img src={r.image} alt="" className="h-12 w-20 rounded-lg object-cover" /> : "—") },
        { key: "endsAt", label: "Until", render: (r) => (r.endsAt ? new Date(r.endsAt).toLocaleDateString("en-IN") : "—") },
        { key: "active", label: "Active", render: (r) => <Pill v={r.active} /> },
      ]}
    />
  );
}
