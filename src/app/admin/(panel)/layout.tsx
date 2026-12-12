import { redirect } from "next/navigation";
import { getSessionUser, ADMIN_ROLES, can } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Admin", template: "%s · Admin · THE CREAMY CO" }, robots: { index: false } };

const NAV = [
  { href: "/admin", label: "Overview", m: "dashboard",  g: "Sales", icon: "LayoutDashboard" },
  { href: "/admin/orders", label: "Orders", m: "orders",  g: "Sales", icon: "ShoppingBag" },
  { href: "/admin/products", label: "Products", m: "products",  g: "Catalogue", icon: "IceCreamCone" },
  { href: "/admin/inventory", label: "Inventory", m: "inventory",  g: "Catalogue", icon: "Boxes" },
  { href: "/admin/delivery", label: "Delivery", m: "delivery",  g: "Operations", icon: "Truck" },
  { href: "/admin/coupons", label: "Discounts", m: "coupons",  g: "Sales", icon: "Tag" },
  { href: "/admin/enquiries", label: "Enquiries", m: "enquiries",  g: "Operations", icon: "Inbox" },
  { href: "/admin/gallery", label: "Gallery & Events", m: "content",  g: "Content", icon: "Images" },
  { href: "/admin/served", label: "Where We Served", m: "content",  g: "Content", icon: "MapPinned" },
  { href: "/admin/testimonials", label: "Testimonials", m: "content",  g: "Content", icon: "Quote" },
  { href: "/admin/catalogues", label: "Catalogues", m: "content",  g: "Catalogue", icon: "FileText" },
  { href: "/admin/customers", label: "Customers", m: "customers",  g: "Sales", icon: "Users" },
  { href: "/admin/notifications", label: "Notifications", m: "notifications",  g: "Operations", icon: "Bell" },
  { href: "/admin/settings", label: "Settings", m: "settings",  g: "Account", icon: "Settings" },
  { href: "/admin/account", label: "My account", m: "dashboard",  g: "Account", icon: "KeyRound" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await getSessionUser();
  if (!u || !ADMIN_ROLES.includes(u.role)) redirect("/admin/login");
  // Orders waiting for someone to accept them, shown as a badge in the menu.
  let newOrders = 0;
  if (can(u.role, "orders")) {
    await connectDB();
    newOrders = await Order.countDocuments({ status: { $in: ["Order Placed", "Payment Confirmed"] }, paymentStatus: { $in: ["paid", "cod_pending"] } });
  }
  return (
    // The admin stays in the light theme.
    <div className="tone-fixed admin-ui min-h-screen">
      <AdminShell user={{ name: u.name, role: u.role }} nav={NAV.filter((n) => can(u.role, n.m)).map((n) => (n.href === "/admin/orders" ? { ...n, badge: newOrders } : n))}>
        {children}
      </AdminShell>
    </div>
  );
}
