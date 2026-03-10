import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mic, BookOpen, Users } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-900/50 to-transparent" />
        <div className="relative mx-auto max-w-6xl px-6 py-24 md:py-32">
          <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl lg:text-6xl">
            English Chatter
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-400 md:text-xl">
            AI-powered speech assessment for young English learners. Help your
            child (ages 5–8) build confidence in spoken English with personalized
            pronunciation feedback and a recommended learning plan.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button asChild size="lg" className="gap-2">
              <Link href="/register">
                Register for Seminar
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#how-it-works">How It Works</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-6 py-20 md:py-28"
      >
        <h2 className="text-2xl font-semibold text-white md:text-3xl">
          How It Works
        </h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/20 text-accent">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-medium text-white">1. Register</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Parents register their child with basic information. Quick and
              simple.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/20 text-accent">
              <Mic className="h-6 w-6" />
            </div>
            <h3 className="font-medium text-white">2. Record</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Your child records short speech prompts in the browser. No app
              install required.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/20 text-accent">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="font-medium text-white">3. Get Report</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Receive an AI-powered diagnostic report with scores, strengths,
              and a personalized learning plan.
            </p>
          </div>
        </div>
      </section>

      {/* Founder Credibility */}
      <section className="border-t border-zinc-800 bg-zinc-900/30">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <h2 className="text-2xl font-semibold text-white md:text-3xl">
            About English Chatter
          </h2>
          <p className="mt-6 max-w-2xl text-zinc-400">
            English Chatter helps children build confidence in spoken English by
            combining AI speech analysis with live instruction. We plan to launch
            first in Korea, and then expand globally. Our platform is designed
            for young learners ages 5–8, with a focus on making assessment
            engaging and stress-free.
          </p>
        </div>
      </section>

      {/* Seminar CTA + Form */}
      <section className="border-t border-zinc-800">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <h2 className="text-2xl font-semibold text-white md:text-3xl">
            Join Our Seminar
          </h2>
          <p className="mt-4 max-w-xl text-zinc-400">
            Be among the first 50–100 students to try English Chatter. Register
            now to secure your spot.
          </p>
          <div className="mt-10">
            <Button asChild size="lg" className="gap-2">
              <Link href="/register">
                Register Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Form embed - link to registration page */}
          <div className="mt-16 rounded-xl border border-zinc-800 bg-zinc-900/50 p-8">
            <h3 className="text-lg font-medium text-white">
              Registration Form
            </h3>
            <p className="mt-2 text-sm text-zinc-400">
              Complete the form to register your child for the speaking
              assessment.
            </p>
            <div className="mt-6">
              <Button asChild>
                <Link href="/register">Go to Registration Form</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Video Placeholder */}
      <section className="border-t border-zinc-800">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <h2 className="text-2xl font-semibold text-white md:text-3xl">
            See It In Action
          </h2>
          <div className="mt-8 aspect-video w-full max-w-3xl rounded-xl border border-zinc-800 bg-zinc-900/50 flex items-center justify-center">
            <p className="text-zinc-500">Demo video placeholder</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8">
        <div className="mx-auto max-w-6xl px-6 text-center text-sm text-zinc-500">
          © {new Date().getFullYear()} English Chatter. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
