"use client";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { Pill } from "@/components/admin/ui";

const EVENT_FIELDS = [
  { name: "name", label: "Event name" },
  { name: "category", label: "Category", type: "select" as const, options: ["Wedding", "Birthday", "Corporate", "Private Celebration", "Manufacturing", "Products", "Other"] },
  { name: "date", label: "Date", type: "date" as const },
  { name: "venue", label: "Venue" },
  { name: "location", label: "Location / city" },
  { name: "description", label: "Description", type: "textarea" as const },
  { name: "images", label: "Photographs (genuine company photos only)", type: "media" as const, folder: "events" },
  { name: "video", label: "Video", type: "media" as const, folder: "events", multiple: false, accept: "video/*" },
  { name: "showInServed", label: "Where We Have Served", type: "checkbox" as const, help: "Also list under 'Where We Have Served'" },
  { name: "published", label: "Published", type: "checkbox" as const, help: "Visible on the website" },
];

export default function GalleryAdmin() {
  return (
    <AdminCrud
      resource="events"
      title="Gallery & events"
      sub="Published items appear automatically on the Gallery, Manufacturing and Home pages."
      createLabel="Add event / album"
      defaults={{ name: "", category: "Wedding", images: [], published: false, showInServed: false }}
      fields={EVENT_FIELDS}
      columns={[
        { key: "name", label: "Event" },
        { key: "category", label: "Category" },
        { key: "date", label: "Date", render: (r) => (r.date ? new Date(r.date).toLocaleDateString("en-IN") : "—") },
        { key: "images", label: "Media", render: (r) => `${r.images?.length ?? 0} photos${r.video ? " + video" : ""}` },
        { key: "published", label: "Published", render: (r) => <Pill v={r.published} /> },
      ]}
    />
  );
}
