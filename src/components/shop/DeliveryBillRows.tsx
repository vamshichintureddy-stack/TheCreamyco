import clsx from "clsx";
import { inr } from "@/lib/site";
import { deliveryBillLines, type BillSource } from "@/lib/delivery-fee";

/** Delivery fee, handling and GST rows for a bill. Renders <div>s meant to sit inside a <dl>. */
export function DeliveryBillRows({ o, freeClass = "font-semibold text-leaf", noteClass = "text-[12px] text-ink/50" }: { o: BillSource; freeClass?: string; noteClass?: string }) {
  return (
    <>
      {deliveryBillLines(o).map((l) => (
        <div key={l.key}>
          <div className="flex justify-between gap-3">
            <dt className="opacity-65">{l.label}</dt>
            <dd className={clsx("tabular-nums", l.free && freeClass)}>{l.free ? "Free" : inr(l.amount)}</dd>
          </div>
          {l.note && <p className={noteClass}>{l.note}</p>}
        </div>
      ))}
    </>
  );
}
