import Link from "next/link";
import { ScoopArt } from "@/components/ScoopArt";

export default function NotFound() {
  return (
    <section className="grid min-h-[80vh] place-items-center bg-cream px-6 pt-28 text-center">
      <div>
        <ScoopArt kind="cone" accent="#E9A2AB" className="mx-auto h-48 w-auto -rotate-12" />
        <p className="eyebrow mt-6">404</p>
        <h1 className="h2 mt-2">This scoop has melted away.</h1>
        <p className="lede mt-3">The page you're looking for doesn't exist.</p>
        <Link href="/" className="btn-primary mt-8">Back to home</Link>
      </div>
    </section>
  );
}
