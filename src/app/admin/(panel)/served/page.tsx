"use client";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { Pill } from "@/components/admin/ui";

export default function Served() {
  return (
    <AdminCrud
      resource="events"
      title="Where we have served"
      sub="Only add genuine venues and events. Entries marked 'Where We Have Served' and published show on the Gallery page."
      createLabel="Add venue"
      defaults={{ name: "", category: "Other", images: [], published: false, showInServed: true }}
      fields={[
        { name: "venue", label: "Venue name" },
        { name: "location", label: "City" },
        { name: "name", label: "Event name" },
        { name: "date", label: "Event date", type: "date" },
        { name: "category", label: "Category", type: "select", options: ["Wedding", "Birthday", "Corporate", "Private Celebration", "Other"] },
        { name: "images", label: "Event photograph", type: "media", folder: "events" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "showInServed", label: "Show in list", type: "checkbox", help: "Listed under Where We Have Served" },
        { name: "published", label: "Published", type: "checkbox", help: "Visible on the website" },
      ]}
      columns={[
        { key: "venue", label: "Venue" },
        { key: "location", label: "City" },
        { key: "name", label: "Event" },
        { key: "showInServed", label: "Listed", render: (r) => <Pill v={r.showInServed} /> },
        { key: "published", label: "Published", render: (r) => <Pill v={r.published} /> },
      ]}
    />
  );
}
