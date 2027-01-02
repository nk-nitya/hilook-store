import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/products/new", label: "Add product" },
  { href: "/admin/products/import", label: "Upload CSV" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/gst", label: "GST" },
  { href: "/admin/whatsapp", label: "WhatsApp chats" },
  { href: "/admin/tickets", label: "Tickets" },
  { href: "/admin/complaints", label: "Complaints" },
];

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <div className="grid gap-6 md:grid-cols-[180px_1fr] print:block">
      <nav className="flex gap-2 overflow-x-auto md:flex-col print:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm whitespace-nowrap hover:bg-brand-50 hover:text-brand-700">
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
