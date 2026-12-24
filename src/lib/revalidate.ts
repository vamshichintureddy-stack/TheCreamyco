import "server-only";
import { revalidatePath } from "next/cache";

/** Refreshes the saved copies of public pages, so an admin change shows on the website straight away. */
export function revalidateFor(resource: string) {
  if (["enquiries", "coupons", "zones"].includes(resource)) return;
  revalidatePath("/", "layout");
}
