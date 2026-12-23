import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles, BrainCircuit, Layers, CalendarClock, BarChart3, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Button } from "../components/ui/Primitives";
import { login, signup } from "../lib/auth";

const FEATURES = [
  { icon: BrainCircuit, text: "AI summaries from your own notes & slides" },
  { icon: Layers, text: "Auto-generated flashcards with spaced repetition" },
  { icon: CalendarClock, text: "A study plan that adapts to your quiz scores" },
  { icon: BarChart3, text: "Analytics that surface exactly what to review" },
];

const ERROR_MESSAGES = {
  invalid_credentials: "Incorrect email or password.",
  invalid_email: "Enter a valid email address.",
  weak_password: "Password must be at least 6 characters.",
  email_in_use: "An account with that email already exists.",
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const result = mode === "signin" ? await login(email, password) : await signup(email, password, name);
    if (result.ok) {
      const redirectTo = location.state?.from || "/";
      navigate(redirectTo, { replace: true });
    } else {
      setError(ERROR_MESSAGES[result.error] || "Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-[#f6f5fb]">
      <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-80 w-80 animate-float-slow rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-black/10 blur-3xl" />

        <div className="relative flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <Sparkles size={20} />
          </div>
          <span className="text-lg font-extrabold tracking-tight">StudyAI</span>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Turn your notes into a personalized study plan.
          </h1>
          <div className="mt-8 space-y-4">
            {FEATURES.map((f) => (
              <div key={f.text} className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <f.icon size={17} />
                </div>
                <p className="text-sm font-medium text-brand-50">{f.text}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-brand-100/70">
          Group project · LastMile Generative AI Developer
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
              <Sparkles size={18} />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-ink">StudyAI</span>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-ink">
            {mode === "signin" ? "Sign in" : "Create your account"}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {mode === "signin" ? "Use your StudyAI account to continue." : "Sign up with your email to get started."}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {mode === "signup" && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wide text-ink-soft">Name</label>
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-ink-soft">Email</label>
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-ink-soft">Password</label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={mode === "signup" ? 6 : undefined}
                  className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 pr-11 text-sm outline-none focus:border-brand-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-coral-400/10 px-3 py-2.5 text-xs font-semibold text-coral-600">
                <AlertCircle size={15} />
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full justify-center" disabled={submitting}>
              {submitting ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => {
              setMode((m) => (m === "signin" ? "signup" : "signin"));
              setError("");
            }}
            className="mt-5 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
