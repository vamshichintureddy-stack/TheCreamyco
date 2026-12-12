"use client";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { Pill } from "@/components/admin/ui";

export default function Testimonials() {
  return (
    <AdminCrud
      resource="testimonials"
      title="Testimonials"
      sub="Add only genuine customer feedback. Only approved + published testimonials appear on the website."
      createLabel="Add testimonial"
      defaults={{ name: "", quote: "", status: "pending", published: false, order: 0 }}
      filters={{ key: "status", options: ["pending", "approved", "rejected"] }}
      fields={[
        { name: "name", label: "Customer name" },
        { name: "context", label: "Context (e.g. Wedding catering, Kukatpally)" },
        { name: "quote", label: "Testimonial", type: "textarea" },
        { name: "status", label: "Review status", type: "select", options: ["pending", "approved", "rejected"] },
        { name: "published", label: "Published", type: "checkbox", help: "Show on website (requires approval)" },
        { name: "order", label: "Sort order", type: "number" },
      ]}
      columns={[
        { key: "name", label: "Customer" },
        { key: "quote", label: "Quote", render: (r) => <span className="line-clamp-2 max-w-md text-xs">{r.quote}</span> },
        { key: "status", label: "Status", render: (r) => <Pill v={r.status} /> },
        { key: "published", label: "Published", render: (r) => <Pill v={r.published} /> },
      ]}
    />
  );
}
