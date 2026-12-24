"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, CheckCircle2, Mail, Lock, User, Phone, ArrowRight, AlertCircle } from "lucide-react";
import clsx from "clsx";

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Something went wrong");
  return j;
}

/** A text field with a leading icon. */
function F({ icon: Icon, label, id, hint, ...rest }: { icon: typeof Mail; label: string; id: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <Icon size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" aria-hidden />
        <input id={id} name={id} className="field !pl-11" {...rest} />
      </div>
      {hint && <p className="mt-1.5 text-[12px] text-ink/45">{hint}</p>}
    </div>
  );
}

function Pw({ name, label, auto, meter = false }: { name: string; label: string; auto: string; meter?: boolean }) {
  const [show, setShow] = useState(false);
  const [v, setV] = useState("");
  const checks = [v.length >= 8, /[a-z]/i.test(v), /\d/.test(v)];
  const score = checks.filter(Boolean).length;
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <div className="relative">
        <Lock size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" aria-hidden />
        <input id={name} name={name} type={show ? "text" : "password"} required autoComplete={auto} value={v} onChange={(e) => setV(e.target.value)} className="field !pl-11 pr-12" />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink/40 transition hover:bg-ink/5 hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
      </div>
      {meter && (
        <div className="mt-2.5">
          <div className="grid grid-cols-3 gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className={clsx("h-1 rounded-full transition-colors", i < score ? (score === 3 ? "bg-leaf" : "bg-gold") : "bg-ink/10")} />
            ))}
          </div>
          <p className="mt-1.5 flex flex-wrap gap-x-3 text-[12px] text-ink/50">
            {["8+ characters", "a letter", "a number"].map((t, i) => (
              <span key={t} className={clsx("inline-flex items-center gap-1", checks[i] && "text-leaf")}>
                <CheckCircle2 size={12} className={checks[i] ? "" : "opacity-30"} /> {t}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}

function Err({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-xl border border-berry/20 bg-berry/[0.06] px-4 py-3 text-[13.5px] text-berry" role="alert">
      <AlertCircle size={16} className="mt-0.5 shrink-0" /> {children}
    </p>
  );
}

const safeNext = (n: string | null, fallback: string) => (n && /^\/(?![\/\\])/.test(n) && !/[\t\r\n]/.test(n) ? n : fallback);

export function LoginForm({ admin = false, trade = false }: { admin?: boolean; trade?: boolean }) {
  const sp = useSearchParams();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setErr("");
        setBusy(true);
        try {
          const d = Object.fromEntries(new FormData(e.currentTarget));
          const r = await post(`/api/auth/login${admin ? "?area=admin" : ""}`, d);
          const isTrade = ["retailer", "distributor"].includes(r.role ?? r.user?.role);
          // A full page load: moving inside the app right after signing in could get stuck on the old signed-out page.
          window.location.assign(safeNext(sp.get("next"), admin ? "/admin" : trade || isTrade ? "/trade" : "/account"));
        } catch (e) {
          setErr((e as Error).message);
          setBusy(false);
        }
      }}
    >
      <F icon={Mail} id="email" label="Email" type="email" required autoComplete="email" placeholder="you@example.com" />
      <Pw name="password" label="Password" auto="current-password" />
      {!admin && (
        <div className="-mt-1 text-right">
          <Link href="/forgot-password" className="text-[13px] font-semibold text-toffee hover:text-ink">Forgot password?</Link>
        </div>
      )}
      {err && <Err>{err}</Err>}
      <button className="btn-primary group w-full !py-4" disabled={busy}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : null} Sign in
        {!busy && <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />}
      </button>
      {!admin && (
        <p className="pt-2 text-center text-[14px] text-ink/60">
          New here? <Link href={trade ? "/retailer-registration" : "/register"} className="font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4">{trade ? "Apply for a trade account" : "Create an account"}</Link>
        </p>
      )}
    </form>
  );
}

export function RegisterForm() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setErr("");
        setBusy(true);
        try {
          await post("/api/auth/register", Object.fromEntries(new FormData(e.currentTarget)));
          window.location.assign("/account?welcome=1");
        } catch (e) {
          setErr((e as Error).message);
          setBusy(false);
        }
      }}
    >
      <F icon={User} id="name" label="Full name" required minLength={2} autoComplete="name" placeholder="Your name" />
      <div className="grid gap-4 sm:grid-cols-2">
        <F icon={Phone} id="mobile" label="Mobile number" required pattern="[6-9][0-9]{9}" title="10-digit Indian mobile number" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile" />
        <F icon={Mail} id="email" label="Email" type="email" required autoComplete="email" placeholder="Email address" />
      </div>
      <Pw name="password" label="Password" auto="new-password" meter />
      <Pw name="confirmPassword" label="Confirm password" auto="new-password" />
      {err && <Err>{err}</Err>}
      <button className="btn-primary group w-full !py-4" disabled={busy}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : null} Create account
        {!busy && <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />}
      </button>
      <p className="text-center text-[12px] leading-relaxed text-ink/50">By creating an account you agree to our <Link href="/policies/terms" className="underline">Terms</Link> and <Link href="/policies/privacy" className="underline">Privacy Policy</Link>.</p>
      <p className="text-center text-[14px] text-ink/60">Already have an account? <Link href="/login" className="font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4">Sign in</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  if (done) return <p className="flex gap-2 rounded-2xl bg-ivory p-5 text-sm"><CheckCircle2 className="shrink-0 text-leaf" size={18} /> If an account exists for that email, a reset link is on its way. It expires in 1 hour.</p>;
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); try { await post("/api/auth/forgot", Object.fromEntries(new FormData(e.currentTarget))); setDone(true); } catch (e) { setErr((e as Error).message); } }}>
      <F icon={Mail} id="email" label="Email" type="email" required autoComplete="email" placeholder="you@example.com" />
      {err && <Err>{err}</Err>}
      <button className="btn-primary w-full !py-4">Send reset link</button>
      <p className="text-center text-[14px] text-ink/60">Remembered it? <Link href="/login" className="font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4">Back to sign in</Link></p>
    </form>
  );
}

export function ResetForm() {
  const sp = useSearchParams();
  const [state, setState] = useState<"idle" | "done">("idle");
  const [err, setErr] = useState("");
  if (state === "done") return <div className="space-y-4"><p className="rounded-2xl bg-ivory p-5 text-sm">Your password has been updated.</p><Link href={sp.get("trade") ? "/trade/login" : "/login"} className="btn-primary">Sign in</Link></div>;
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        if (d.password !== d.confirm) return setErr("Passwords do not match");
        try { await post("/api/auth/reset", { email: sp.get("email"), token: sp.get("token"), password: d.password }); setState("done"); } catch (e) { setErr((e as Error).message); }
      }}
    >
      <Pw name="password" label="New password" auto="new-password" meter />
      <Pw name="confirm" label="Confirm new password" auto="new-password" />
      {err && <Err>{err}</Err>}
      <button className="btn-primary w-full !py-4">Update password</button>
    </form>
  );
}

export function VerifyEmail() {
  const sp = useSearchParams();
  const [msg, setMsg] = useState("Verifying…");
  useEffect(() => {
    post("/api/auth/verify-email", { email: sp.get("email"), token: sp.get("token") })
      .then(() => setMsg("Your email is verified. Thank you!"))
      .catch((e) => setMsg(e.message));
  }, [sp]);
  return <div className="space-y-6"><p className="rounded-2xl bg-ivory p-5">{msg}</p><Link href="/account" className="btn-primary">Go to my account</Link></div>;
}
