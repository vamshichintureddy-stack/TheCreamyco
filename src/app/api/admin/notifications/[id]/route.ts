import { handle, ok, requireAdmin } from "@/lib/http";
import { retryOne } from "@/lib/notify";

export const POST = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin("notifications");
  const n = await retryOne((await ctx.params).id);
  return ok({ status: n?.status, error: n?.error });
});
