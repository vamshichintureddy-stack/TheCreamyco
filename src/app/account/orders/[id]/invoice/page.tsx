import { redirect } from "next/navigation";
import { invoiceUrl } from "@/lib/invoice-state";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice", robots: { index: false } };

/** Older emails and bookmarks point here. The invoice is now a PDF download. */
export default async function Invoice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string }> }) {
  redirect(invoiceUrl(encodeURIComponent((await params).id), (await searchParams).k));
}
