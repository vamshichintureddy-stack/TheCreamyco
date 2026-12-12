"use client";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { Pill } from "@/components/admin/ui";

export default function Enquiries() {
  return (
    <AdminCrud
      resource="enquiries"
      title="Enquiries"
      sub="Wholesale, distributor, catering, partnership and general enquiries from the website."
      canCreate={false}
      defaults={{}}
      filters={{ key: "status", options: ["New", "Contacted", "In Progress", "Completed", "Rejected"] }}
      fields={[
        { name: "status", label: "Status", type: "select", options: ["New", "Contacted", "In Progress", "Completed", "Rejected"] },
        { name: "notes", label: "Internal notes", type: "textarea" },
      ]}
      columns={[
        { key: "createdAt", label: "Received", render: (r) => new Date(r.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "short", timeStyle: "short" }) },
        { key: "type", label: "Type", render: (r) => <Pill v={r.type} /> },
        { key: "name", label: "Contact", render: (r) => <span><b>{r.name}</b>{r.company && ` · ${r.company}`}<br /><a href={`tel:+91${r.mobile}`} className="text-xs underline">{r.mobile}</a> <span className="text-xs">{r.email}</span></span> },
        { key: "message", label: "Details", render: (r) => <span className="block max-w-md text-xs">{[r.city, r.eventDate && `Event: ${r.eventDate}`, r.guests && `Guests: ${r.guests}`].filter(Boolean).join(" · ")}<br />{r.message}</span> },
        { key: "status", label: "Status", render: (r) => <Pill v={r.status} /> },
      ]}
    />
  );
}
