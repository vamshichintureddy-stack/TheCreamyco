"use client";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { Pill } from "@/components/admin/ui";

export default function Coupons() {
  return (
    <AdminCrud
      resource="coupons"
      title="Discount codes"
      createLabel="Add code"
      defaults={{ code: "", type: "percent", value: 10, minOrder: 0, active: true }}
      fields={[
        { name: "code", label: "Code" },
        { name: "type", label: "Type", type: "select", options: ["percent", "flat"] },
        { name: "value", label: "Value (% or ₹)", type: "number" },
        { name: "maxDiscount", label: "Max discount (₹, for %)", type: "number" },
        { name: "minOrder", label: "Minimum order (₹)", type: "number" },
        { name: "usageLimit", label: "Usage limit (blank = unlimited)", type: "number" },
        { name: "startsAt", label: "Starts", type: "date" },
        { name: "endsAt", label: "Ends", type: "date" },
        { name: "active", label: "Active", type: "checkbox" },
      ]}
      columns={[
        { key: "code", label: "Code" },
        { key: "value", label: "Discount", render: (r) => (r.type === "percent" ? `${r.value}%` : `₹${r.value}`) },
        { key: "minOrder", label: "Min order" },
        { key: "used", label: "Used", render: (r) => `${r.used ?? 0}${r.usageLimit ? ` / ${r.usageLimit}` : ""}` },
        { key: "active", label: "Active", render: (r) => <Pill v={r.active} /> },
      ]}
    />
  );
}
