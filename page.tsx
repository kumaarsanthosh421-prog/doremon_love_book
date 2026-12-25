"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { createLocalBook, listLocalBooks, setLocalMode } from "@/lib/localBooks";

type Method = "magic" | "phone" | "password";

export default function Home() {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("magic");
  const [mode, setMode] = useState<"login" | "signup">("login");

  // Gmail / email state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  // Mobile OTP state
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Redirect the instant a session arrives (works right after Gmail Magic Link confirm or OTP verify!)
  useEffect(() => {
    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active && data.session) router.replace("/dashboard");
      })
      .catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active && session) router.replace("/dashboard");
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [router]);

  const fullPhone = () => `${countryCode}${phoneDigits.replace(/[^\d]/g, "")}`;

  function friendlyAuthError(raw: string) {
    if (/email logins are disabled|provider is disabled/i.test(raw)) {
      return "Email login is currently turned OFF in Supabase. Go to Supabase → Authentication → Providers → Email, turn 'Enable Email provider' ON, turn 'Confirm email' OFF, and click Save!";
    }
    if (/rate limit|too many requests|over_email_send_rate_limit/i.test(raw)) {
      return "Supabase free-tier email limit reached temporarily. To remove this limit, add custom SMTP (Resend/Brevo/Gmail App Password) in Supabase → Authentication → SMTP Settings & Rate Limits — OR tap 'Open 20-Page Love Book Now' below to use the app instantly with zero limits!";
    }
    if (/unsupported phone provider|phone|sms|twilio/i.test(raw)) {
      return "SMS provider isn’t connected in Supabase yet. Enable Twilio in Supabase → Authentication → Providers → Phone (with your Twilio Account SID, Auth Token & Phone Number) to send real SMS OTPs — OR use 'Open 20-Page Love Book Now' below!";
    }
    return raw;
  }

  function openLocalMode() {
    setLocalMode(true);
    const existing = listLocalBooks();
    if (existing.length > 0) {
      router.push(`/editor/${existing[0].id}`);
    } else {
      const book = createLocalBook();
      router.push(`/editor/${book.id}`);
    }
  }

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const redirectTo =
        typeof window !== "undefined" ? `${window.location.origin}/dashboard` : undefined;
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: redirectTo, shouldCreateUser: true },
      });
      if (error) {
        setMsg({ type: "err", text: friendlyAuthError(error.message) });
      } else {
        setMagicSent(true);
        setMsg({
          type: "ok",
          text: "Request sent to your Gmail! Open the email and tap “Log in / OK” — you’ll be signed in instantly. 💌",
        });
      }
    } catch {
      setMsg({ type: "err", text: "You seem to be offline. Please check your internet connection." });
    } finally {
      setBusy(false);
    }
  }

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    const digits = phoneDigits.replace(/[^\d]/g, "");
    if (digits.length < 7) {
      return setMsg({ type: "err", text: "Please enter a valid mobile number." });
    }
    setBusy(true);
    setMsg(null);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: fullPhone(),
      });
      if (error) {
        setMsg({ type: "err", text: friendlyAuthError(error.message) });
      } else {
        setOtpSent(true);
        setMsg({
          type: "ok",
          text: `OTP sent to ${fullPhone()}! Enter the 6-digit code below to log in. 📱`,
        });
      }
    } catch {
      setMsg({ type: "err", text: "Could not send OTP right now. Check your internet connection." });
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (otpCode.trim().length < 4) {
      return setMsg({ type: "err", text: "Please enter the OTP code received on your mobile." });
    }
    setBusy(true);
    setMsg(null);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: fullPhone(),
        token: otpCode.trim(),
        type: "sms",
      });
      if (error) {
        setMsg({ type: "err", text: error.message });
      } else if (data.session) {
        router.replace("/dashboard");
      }
    } catch {
      setMsg({ type: "err", text: "Could not verify OTP. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const { data, error } =
        mode === "signup"
          ? await supabase.auth.signUp({ email: email.trim(), password })
          : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) return setMsg({ type: "err", text: friendlyAuthError(error.message) });
      if (data.session) router.replace("/dashboard");
      else
        setMsg({
          type: "ok",
          text: "Check your Gmail inbox to confirm your account, then log in! 💌",
        });
    } catch {
      setMsg({ type: "err", text: "You seem to be offline. Please connect to the internet." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-5xl items-center gap-8 px-5 py-10 md:grid-cols-2 md:gap-10">
      <section className="anim-copter-float">
        <p className="anim-pop-badge mb-3 inline-flex items-center gap-2 rounded-full border-2 border-bubble-100 bg-white px-4 py-1 text-sm font-bold text-bubble-700 shadow-sm">
          💙 Doraemon 20-Page Love Book
        </p>
        <h1 className="font-serif text-4xl leading-tight md:text-5xl">
          Make a proposal they will <span className="text-bubble-600">never forget</span>.
        </h1>
        <p className="mt-4 text-base text-ink/75 sm:text-lg">
          <strong>7 love letters</strong>, <strong>8 photo memory pages</strong> (4 photos each +
          memory box), <strong>3 love quiz pages</strong>, and{" "}
          <strong>2 interactive couples games</strong> — all editable manually or with{" "}
          <strong>AI Auto-Edit ✨</strong>!
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold sm:text-sm">
          <span className="rounded-full bg-bell-400/50 px-3 py-1">💌 P1–7: Love Letters</span>
          <span className="rounded-full bg-bubble-100/90 px-3 py-1">📸 P8–15: Photo Memories</span>
          <span className="rounded-full bg-bell-400/50 px-3 py-1">🎯 P16–18: Love Quiz</span>
          <span className="rounded-full bg-bubble-100/90 px-3 py-1">🎮 P19–20: Couples Games</span>
        </div>
      </section>

      <div className="card anim-pocket-pop space-y-4 p-6 sm:p-8">
        {/* 3-way login method selector */}
        <div className="flex gap-1 rounded-full bg-bubble-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMsg(null);
              setMethod("magic");
            }}
            className={`flex-1 rounded-full px-2 py-2 text-xs font-bold transition sm:text-sm ${
              method === "magic" ? "bg-bubble-500 text-white shadow-sm" : "text-ink/70 hover:text-ink"
            }`}
          >
            💌 Gmail Link
          </button>
          <button
            type="button"
            onClick={() => {
              setMsg(null);
              setMethod("phone");
            }}
            className={`flex-1 rounded-full px-2 py-2 text-xs font-bold transition sm:text-sm ${
              method === "phone" ? "bg-heart-500 text-white shadow-sm" : "text-ink/70 hover:text-ink"
            }`}
          >
            📱 Mobile OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setMsg(null);
              setMethod("password");
            }}
            className={`flex-1 rounded-full px-2 py-2 text-xs font-bold transition sm:text-sm ${
              method === "password" ? "bg-bell-400 text-ink shadow-sm" : "text-ink/70 hover:text-ink"
            }`}
          >
            🔑 Password
          </button>
        </div>

        {/* 1. PASSWORDLESS GMAIL MAGIC LINK */}
        {method === "magic" && (
          <form onSubmit={sendMagicLink} className="space-y-4">
            <div>
              <h2 className="font-serif text-2xl">Instant Gmail Login 💌</h2>
              <p className="mt-1 text-xs text-ink/65">
                Enter your Gmail. Tap <strong>OK / Confirm</strong> in your inbox and you’re logged
                in the very next second — no password needed!
              </p>
            </div>
            <label className="block text-sm font-bold text-ink/80">
              Gmail / Email
              <input
                className="input mt-1 font-normal"
                type="email"
                placeholder="yourname@gmail.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button className="btn-primary w-full py-3 text-base" disabled={busy}>
              {busy ? "Sending..." : magicSent ? "Resend Gmail Confirm Link" : "Send Gmail Confirm Link ✨"}
            </button>
            {magicSent && (
              <p className="rounded-xl bg-bubble-50 p-3 text-xs font-semibold text-bubble-700">
                ⏳ Waiting for you to tap the confirmation link in <strong>{email}</strong>…
              </p>
            )}
          </form>
        )}

        {/* 2. MOBILE NUMBER + SMS OTP */}
        {method === "phone" && (
          <form onSubmit={otpSent ? verifyOtp : sendOtp} className="space-y-4">
            <div>
              <h2 className="font-serif text-2xl">Mobile OTP Login 📱</h2>
              <p className="mt-1 text-xs text-ink/65">
                We’ll send a one-time OTP to your mobile number. Enter it here to accept &amp; log
                in instantly.
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="mobile-number" className="block text-sm font-bold text-ink/80">
                Mobile Number
              </label>
              <div className="flex gap-2">
                <select
                  aria-label="Country code"
                  className="input !w-28 shrink-0 px-2 font-bold"
                  value={countryCode}
                  disabled={otpSent}
                  onChange={(e) => setCountryCode(e.target.value)}
                >
                  <option value="+91">🇮🇳 +91</option>
                  <option value="+64">🇳🇿 +64</option>
                  <option value="+1">🇺🇸 +1</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+61">🇦🇺 +61</option>
                  <option value="+65">🇸🇬 +65</option>
                  <option value="+971">🇦🇪 +971</option>
                </select>
                <input
                  id="mobile-number"
                  className="input min-w-0 flex-1 font-normal"
                  type="tel"
                  inputMode="numeric"
                  placeholder="9876543210"
                  required
                  disabled={otpSent}
                  value={phoneDigits}
                  onChange={(e) => setPhoneDigits(e.target.value)}
                />
              </div>
            </div>

            {otpSent && (
              <label className="block text-sm font-bold text-ink/80">
                Enter OTP Code
                <input
                  className="input mt-1 text-center text-lg tracking-[0.35em]"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^\d]/g, ""))}
                />
              </label>
            )}

            <button className="btn-heart w-full py-3 text-base" disabled={busy}>
              {busy
                ? "Please wait..."
                : otpSent
                ? "Verify OTP & Log in ✅"
                : "Send OTP to Mobile 📲"}
            </button>

            {otpSent && (
              <button
                type="button"
                className="w-full text-xs font-bold text-bubble-700 underline"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode("");
                  setMsg(null);
                }}
              >
                Change mobile number / resend OTP
              </button>
            )}
          </form>
        )}

        {/* 3. GMAIL + PASSWORD (with show/hide eye icon) */}
        {method === "password" && (
          <form onSubmit={submitPassword} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">
                {mode === "signup" ? "Create Account ✨" : "Password Login 🔑"}
              </h2>
            </div>

            <label className="block text-sm font-bold text-ink/80">
              Gmail / Email
              <input
                className="input mt-1 font-normal"
                type="email"
                placeholder="yourname@gmail.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <div className="space-y-1">
              <label htmlFor="login-password" className="block text-sm font-bold text-ink/80">
                Password
              </label>
              <div className="flex h-[48px] items-center rounded-2xl border-2 border-bubble-100 bg-white/95 pr-1.5 transition focus-within:border-bubble-500 focus-within:ring-4 focus-within:ring-bubble-100/70">
                <input
                  id="login-password"
                  className="h-full min-w-0 flex-1 rounded-2xl bg-transparent px-4 text-base font-normal outline-none"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password (min 6 characters)"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-bubble-700 transition hover:bg-bubble-50 active:scale-95"
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
                      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              <span className="block text-xs font-normal text-ink/55">
                {showPassword ? "Password is visible 👁️" : "Tap the eye icon to show password"}
              </span>
            </div>

            <button className="btn-primary w-full py-3 text-base" disabled={busy}>
              {busy ? "Please wait..." : mode === "signup" ? "Create Account & Start ✨" : "Log in 💙"}
            </button>

            <button
              type="button"
              className="w-full text-sm font-semibold text-bubble-700 underline"
              onClick={() => {
                setMsg(null);
                setMode(mode === "signup" ? "login" : "signup");
              }}
            >
              {mode === "signup" ? "Already have an account? Log in" : "New here? Create an account"}
            </button>
          </form>
        )}

        {msg && (
          <p
            className={`rounded-xl p-3 text-xs font-semibold sm:text-sm ${
              msg.type === "ok"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-heart-500/10 text-heart-600"
            }`}
          >
            {msg.text}
          </p>
        )}

        <div className="border-t border-bubble-100 pt-3">
          <button
            type="button"
            onClick={openLocalMode}
            className="btn-bell w-full py-2.5 text-sm"
          >
            🚀 Open 20-Page Love Book Now (No Limit)
          </button>
          <p className="mt-1.5 text-center text-[11px] text-ink/55">
            Instant access saved on this device while Twilio / custom SMTP are being set up.
          </p>
        </div>
      </div>
    </main>
  );
}
