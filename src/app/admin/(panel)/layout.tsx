import { redirect } from "next/navigation";
import { getSessionUser, ADMIN_ROLES, can } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { connectDB } from "@/lib/db";
import { Order, Review, TradeAccount } from "@/lib/models";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Admin", template: "%s · Admin · THE CREAMY CO" }, robots: { index: false } };

const NAV = [
  { href: "/admin", label: "Overview", m: "dashboard",  g: "Sales", icon: "LayoutDashboard" },
  { href: "/admin/orders", label: "Orders", m: "orders",  g: "Sales", icon: "ShoppingBag" },
  { href: "/admin/payments", label: "Payments", m: "payments",  g: "Sales", icon: "CreditCard" },
  { href: "/admin/trade", label: "Retailers & Distributors", m: "trade",  g: "Sales", icon: "Store" },
  { href: "/admin/products", label: "Products", m: "products",  g: "Catalogue", icon: "IceCreamCone" },
  { href: "/admin/ranges", label: "Flavour ranges", m: "products",  g: "Catalogue", icon: "Layers" },
  { href: "/admin/inventory", label: "Inventory", m: "inventory",  g: "Catalogue", icon: "Boxes" },
  { href: "/admin/delivery", label: "Delivery", m: "delivery",  g: "Operations", icon: "Truck" },
  { href: "/admin/coupons", label: "Discounts", m: "coupons",  g: "Sales", icon: "Tag" },
  { href: "/admin/enquiries", label: "Enquiries", m: "enquiries",  g: "Operations", icon: "Inbox" },
  { href: "/admin/banners", label: "Homepage banners", m: "content",  g: "Content", icon: "PanelTop" },
  { href: "/admin/reviews", label: "Customer reviews", m: "reviews",  g: "Content", icon: "Star" },
  { href: "/admin/company-profile", label: "Company profile PDF", m: "settings",  g: "Content", icon: "BookOpen" },
  { href: "/admin/gallery", label: "Gallery & Events", m: "content",  g: "Content", icon: "Images" },
  { href: "/admin/served", label: "Where We Served", m: "content",  g: "Content", icon: "MapPinned" },
  { href: "/admin/testimonials", label: "Testimonials", m: "content",  g: "Content", icon: "Quote" },
  { href: "/admin/catalogues", label: "Catalogues", m: "content",  g: "Catalogue", icon: "FileText" },
  { href: "/admin/customers", label: "Customers", m: "customers",  g: "Sales", icon: "Users" },
  { href: "/admin/notifications", label: "Notifications", m: "notifications",  g: "Operations", icon: "Bell" },
  { href: "/admin/activity", label: "Activity log", m: "audit",  g: "Account", icon: "History" },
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
  const badges: Record<string, number> = { "/admin/orders": newOrders };
  if (can(u.role, "trade")) badges["/admin/trade"] = await TradeAccount.countDocuments({ status: "pending" });
  if (can(u.role, "reviews")) { await connectDB(); badges["/admin/reviews"] = await Review.countDocuments({ status: "pending" }); }
  return (
    // The admin stays in the light theme.
    <div className="tone-fixed admin-ui min-h-screen">
      <AdminShell user={{ name: u.name, role: u.role }} nav={NAV.filter((n) => can(u.role, n.m)).map((n) => ({ ...n, badge: badges[n.href] }))}>
        {children}
      </AdminShell>
    </div>
  );
}
