import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mic, BookOpen, Users, Sparkles } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-[var(--gradient-hero)]"
          style={{
            background: "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(16, 185, 129, 0.15), transparent), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(99, 102, 241, 0.08), transparent), radial-gradient(ellipse 60% 40% at 0% 0%, rgba(16, 185, 129, 0.06), transparent)",
          }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,var(--background)_95%)]" />
        <div className="relative mx-auto max-w-6xl px-6 py-28 md:py-40">
          <div className="animate-fade-in">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-400">
              <Sparkles className="h-4 w-4" />
              AI-powered speech assessment
            </div>
          </div>
          <h1 className="mt-4 font-display text-5xl font-bold tracking-tight text-white md:text-6xl lg:text-7xl animate-fade-in-delay-1 opacity-0">
            English Chatter
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-400 md:text-xl animate-fade-in-delay-2 opacity-0">
            Help your child (ages 5–8) build confidence in spoken English with
            personalized pronunciation feedback and a recommended learning plan.
          </p>
          <div className="mt-12 flex flex-wrap gap-4 animate-fade-in-delay-3 opacity-0">
            <Button
              asChild
              size="lg"
              className="gap-2 bg-emerald-500 text-emerald-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 hover:-translate-y-0.5"
            >
              <Link href="/register">
                Register for Seminar
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-zinc-600/80 bg-zinc-900/50 hover:bg-zinc-800/50 hover:border-zinc-500"
            >
              <Link href="#how-it-works">How It Works</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-6 py-24 md:py-32"
      >
        <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">
          How It Works
        </h2>
        <p className="mt-3 max-w-xl text-zinc-400">
          Three simple steps to get your child&apos;s personalized pronunciation report.
        </p>
        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {[
            {
              icon: Users,
              step: "1",
              title: "Register",
              desc: "Parents register their child with basic information. Quick and simple.",
            },
            {
              icon: Mic,
              step: "2",
              title: "Record",
              desc: "Your child records short speech prompts in the browser. No app install required.",
            },
            {
              icon: BookOpen,
              step: "3",
              title: "Get Report",
              desc: "Receive an AI-powered diagnostic report with scores, strengths, and a personalized learning plan.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="group rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-8 transition-all duration-300 hover:border-zinc-700/80 hover:bg-zinc-900/60 hover:shadow-xl hover:shadow-black/20"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 transition-colors group-hover:bg-emerald-500/25">
                <item.icon className="h-7 w-7" />
              </div>
              <span className="text-xs font-medium uppercase tracking-wider text-emerald-500/80">
                Step {item.step}
              </span>
              <h3 className="mt-2 text-xl font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="border-t border-zinc-800/50 bg-zinc-950/50">
        <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
          <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">
            About English Chatter
          </h2>
          <p className="mt-6 max-w-2xl text-zinc-400 leading-relaxed">
            English Chatter helps children build confidence in spoken English by
            combining AI speech analysis with live instruction. We plan to launch
            first in Korea, and then expand globally. Our platform is designed
            for young learners ages 5–8, with a focus on making assessment
            engaging and stress-free.
          </p>
        </div>
      </section>

      {/* Seminar CTA */}
      <section className="border-t border-zinc-800/50">
        <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
          <div className="rounded-2xl border border-zinc-800/80 bg-gradient-to-br from-zinc-900/80 to-zinc-950/80 p-10 md:p-14">
            <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">
              Join Our Seminar
            </h2>
            <p className="mt-4 max-w-xl text-zinc-400">
              Be among the first 50–100 students to try English Chatter. Register
              now to secure your spot.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="gap-2 bg-emerald-500 text-emerald-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/25"
              >
                <Link href="/register">
                  Register Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/register">Go to Registration Form</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Video Placeholder */}
      <section className="border-t border-zinc-800/50">
        <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
          <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">
            See It In Action
          </h2>
          <div className="mt-8 aspect-video w-full max-w-3xl overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/50 flex items-center justify-center">
            <p className="text-zinc-500">Demo video placeholder</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 py-12">
        <div className="mx-auto max-w-6xl px-6 text-center text-sm text-zinc-500">
          © {new Date().getFullYear()} English Chatter. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
