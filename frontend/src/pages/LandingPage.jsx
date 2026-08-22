
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LockKeyhole,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen overflow-hidden bg-[#0A0E17] text-[#E7ECF5]">

      {/* =====================================================
          BACKGROUND GLOW
      ===================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#3E6BF0]/10 blur-3xl" />

        <div className="absolute bottom-[-180px] right-[-100px] h-[360px] w-[360px] rounded-full bg-[#22D3C7]/5 blur-3xl" />
      </div>

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="relative z-10 border-b border-[#232D40]/60 bg-[#0A0E17]/80 backdrop-blur-xl">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">

          {/* LOGO */}

          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3E6BF0]/10">
              <ShieldCheck className="h-6 w-6 text-[#3E6BF0]" />
            </div>

            <div className="text-left">
              <p className="font-display text-lg font-bold tracking-tight">
                SecureVault
              </p>

              <p className="text-[10px] uppercase tracking-[0.2em] text-[#66748A]">
                Digital Security
              </p>
            </div>
          </button>

          {/* NAV ACTIONS */}

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => navigate("/login")}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#AAB5C8] transition hover:bg-[#111827] hover:text-white"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => navigate("/register")}
              className="rounded-xl bg-[#3E6BF0] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#3E6BF0]/10 transition hover:bg-[#5580F5] hover:-translate-y-0.5"
            >
              Get Started
            </button>

          </div>

        </div>
      </header>

      {/* =====================================================
          HERO
      ===================================================== */}

      <main className="relative z-10">

        <section className="mx-auto max-w-7xl px-5 pb-20 pt-20 md:px-8 md:pb-28 md:pt-28">

          <div className="grid items-center gap-16 lg:grid-cols-2">

            {/* LEFT */}

            <div className="animate-[fadeIn_0.7s_ease-out]">

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#232D40] bg-[#111827]/80 px-3.5 py-2 text-xs text-[#8996AD] backdrop-blur">

                <Sparkles className="h-3.5 w-3.5 text-[#22D3C7]" />

                Secure. Private. Built for you.

              </div>

              <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">

                Your digital life,
                <span className="block text-[#3E6BF0]">
                  securely protected.
                </span>

              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-[#8996AD] md:text-lg">
                SecureVault keeps your passwords, credentials, and
                sensitive information protected in one secure place.
                Simple to manage. Powerful enough to protect what
                matters.
              </p>

              {/* CTA */}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="group flex items-center justify-center gap-2 rounded-xl bg-[#3E6BF0] px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#3E6BF0]/10 transition hover:-translate-y-0.5 hover:bg-[#5580F5]"
                >
                  Create Your Vault

                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="rounded-xl border border-[#232D40] bg-[#111827]/70 px-6 py-3.5 text-sm font-semibold text-[#C7D0E0] transition hover:bg-[#1A2333] hover:text-white"
                >
                  Sign In
                </button>

              </div>

              {/* TRUST */}

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-[#66748A]">

                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#22D3C7]" />
                  Encrypted credentials
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#22D3C7]" />
                  Secure authentication
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#22D3C7]" />
                  Privacy focused
                </div>

              </div>

            </div>

            {/* RIGHT - VAULT VISUAL */}

            <div className="relative flex justify-center lg:justify-end">

              {/* Glow */}

              <div className="absolute h-72 w-72 rounded-full bg-[#3E6BF0]/10 blur-3xl" />

              {/* Card */}

              <div className="relative w-full max-w-md">

                <div className="rounded-3xl border border-[#2A354A] bg-[#111827]/95 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">

                  {/* Window Header */}

                  <div className="mb-5 flex items-center justify-between">

                    <div className="flex items-center gap-2">

                      <div className="h-2.5 w-2.5 rounded-full bg-[#E5534B]/70" />
                      <div className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/70" />
                      <div className="h-2.5 w-2.5 rounded-full bg-[#22D3C7]/70" />

                    </div>

                    <span className="text-[10px] uppercase tracking-widest text-[#66748A]">
                      SecureVault
                    </span>

                  </div>

                  {/* Security Header */}

                  <div className="rounded-2xl border border-[#232D40] bg-[#0A0E17] p-5">

                    <div className="flex items-center justify-between">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3E6BF0]/10">
                          <LockKeyhole className="h-5 w-5 text-[#3E6BF0]" />
                        </div>

                        <div>
                          <p className="text-sm font-semibold">
                            Your Vault
                          </p>

                          <p className="text-xs text-[#66748A]">
                            Protected credentials
                          </p>
                        </div>

                      </div>

                      <ShieldCheck className="h-5 w-5 text-[#22D3C7]" />

                    </div>

                    {/* Credential Rows */}

                    <div className="mt-5 space-y-3">

                      <VaultItem
                        icon={<KeyRound className="h-4 w-4" />}
                        title="Google"
                        subtitle="••••••••••••"
                      />

                      <VaultItem
                        icon={<KeyRound className="h-4 w-4" />}
                        title="GitHub"
                        subtitle="••••••••••••"
                      />

                      <VaultItem
                        icon={<KeyRound className="h-4 w-4" />}
                        title="Microsoft"
                        subtitle="••••••••••••"
                      />

                    </div>

                  </div>

                  {/* Bottom Security Status */}

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-[#22D3C7]/10 bg-[#22D3C7]/5 px-4 py-3">

                    <div className="flex items-center gap-2">

                      <div className="h-2 w-2 animate-pulse rounded-full bg-[#22D3C7]" />

                      <span className="text-xs text-[#8996AD]">
                        Vault protected
                      </span>

                    </div>

                    <span className="text-xs font-medium text-[#22D3C7]">
                      Secure
                    </span>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* =====================================================
            FEATURES
        ===================================================== */}

        <section className="border-t border-[#232D40]/60 bg-[#0A0E17]/50">

          <div className="mx-auto max-w-7xl px-5 py-20 md:px-8">

            <div className="mx-auto max-w-2xl text-center">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3E6BF0]">
                Built for security
              </p>

              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
                Everything you need to protect your credentials.
              </h2>

              <p className="mt-4 text-sm leading-6 text-[#8996AD]">
                A clean, secure workspace designed to keep your
                digital credentials organized and protected.
              </p>

            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">

              <FeatureCard
                icon={<LockKeyhole />}
                title="Secure Storage"
                description="Keep your sensitive credentials organized inside your protected digital vault."
              />

              <FeatureCard
                icon={<ShieldCheck />}
                title="Security First"
                description="Authentication and encryption help keep your account and credentials protected."
              />

              <FeatureCard
                icon={<KeyRound />}
                title="Easy Access"
                description="Manage your credentials from one simple and focused dashboard."
              />

            </div>

          </div>

        </section>

      </main>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="relative z-10 border-t border-[#232D40]">

        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-center text-xs text-[#66748A] sm:flex-row sm:items-center sm:justify-between sm:text-left md:px-8">

          <p>
            © 2026 SecureVault. All rights reserved.
          </p>

          <p>
            Protect what matters.
          </p>

        </div>

      </footer>

    </div>
  );
}

// =============================================================
// VAULT ITEM
// =============================================================

function VaultItem({ icon, title, subtitle }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-[#232D40] bg-[#111827] px-4 py-3 transition hover:border-[#3E6BF0]/30">

      <div className="flex items-center gap-3">

        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
          {icon}
        </div>

        <div>
          <p className="text-xs font-medium text-[#DCE3F0]">
            {title}
          </p>

          <p className="mt-0.5 text-[10px] text-[#66748A]">
            {subtitle}
          </p>
        </div>

      </div>

      <div className="h-1.5 w-1.5 rounded-full bg-[#22D3C7]" />

    </div>
  );
}

// =============================================================
// FEATURE CARD
// =============================================================

function FeatureCard({ icon, title, description }) {
  return (
    <div className="group rounded-2xl border border-[#232D40] bg-[#111827]/70 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#3E6BF0]/30 hover:bg-[#111827]">

      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3E6BF0]/10 text-[#3E6BF0] transition group-hover:bg-[#3E6BF0]/15">
        {icon}
      </div>

      <h3 className="mt-5 text-base font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-[#8996AD]">
        {description}
      </p>

    </div>
  );
}

export default LandingPage;
