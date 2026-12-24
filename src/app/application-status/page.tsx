import { Suspense } from "react";
import { StatusCheck } from "@/components/trade/StatusCheck";
export const metadata = { title: "Check Your Application", description: "Check the status of your retailer or distributor application with THE CREAMY CO.", robots: { index: false } };
export default function Page() {
  return (
    <section className="container-x min-h-[80vh] pb-24 pt-32 md:pt-40">
      <h1 className="mx-auto mb-3 max-w-xl text-[clamp(2.2rem,4.6vw,3.6rem)] font-medium leading-[1.05]">Check your application.</h1>
      <p className="mx-auto mb-8 max-w-xl text-[16px] text-ink/65">Enter the application ID we gave you and the mobile number you applied with.</p>
      <Suspense><StatusCheck /></Suspense>
    </section>
  );
}
