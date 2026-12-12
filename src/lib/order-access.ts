import "server-only";
import crypto from "crypto";
import { Types } from "mongoose";
import { connectDB, plain } from "./db";
import { Order } from "./models";
import { getSessionUser, ADMIN_ROLES } from "./auth";
import { orderAccessKey } from "./orders";
import type { OrderDoc } from "@/components/OrderView";

function keyMatches(provided: string | undefined, expected: string) {
  if (!provided || provided.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}

/** Returns the order if the viewer owns it, is staff, or holds the guest access key. */
export async function loadOrderFor(id: string, key?: string) {
  if (!Types.ObjectId.isValid(id)) return null;
  await connectDB();
  const o = await Order.findById(id).lean();
  if (!o) return null;
  const user = await getSessionUser();
  const owner = !!user && String(o.user) === user.id;
  const staff = !!user && ADMIN_ROLES.includes(user.role);
  if (!owner && !staff && !keyMatches(key, orderAccessKey(id))) return null;
  return { order: plain<OrderDoc>(o), owner };
}
