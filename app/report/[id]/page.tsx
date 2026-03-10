import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createServiceClient } from "@/lib/supabase/server";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("assessments")
    .select(
      `
      id,
      pronunciation_score,
      fluency_score,
      confidence_score,
      listening_score,
      transcript,
      strengths,
      improvements,
      learning_plan,
      created_at,
      recordings (
        registrations (
          child_name
        )
      )
    `
    )
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
  }

  const registration = (data.recordings as { registrations: { child_name: string } | null })?.registrations;
  const studentName = registration?.child_name ?? "Student";
  const date = new Date(data.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const scores = [
    { label: "Pronunciation Clarity", value: data.pronunciation_score ?? 0 },
    { label: "Fluency", value: data.fluency_score ?? 0 },
    { label: "Speaking Confidence", value: data.confidence_score ?? 0 },
    { label: "Listening / Response", value: data.listening_score ?? 0 },
  ];

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <Link
          href="/"
          className="text-sm text-zinc-400 hover:text-white transition-colors"
        >
          ← Back to home
        </Link>

        <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900/50 p-8">
          <h1 className="text-2xl font-semibold text-white">
            Speech Assessment Report
          </h1>
          <p className="mt-2 text-zinc-400">
            {studentName} • {date}
          </p>

          <div className="mt-8">
            <h2 className="text-lg font-medium text-white">Skill Scores</h2>
            <div className="mt-4 space-y-4">
              {scores.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-400">{s.label}</span>
                    <span className="font-medium text-white">
                      {Math.round(s.value)}%
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${Math.min(100, Math.max(0, s.value))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-medium text-white">Strengths</h2>
            <ul className="mt-2 list-inside list-disc space-y-1 text-zinc-300">
              {(data.strengths ?? []).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-medium text-white">
              Areas for Improvement
            </h2>
            <ul className="mt-2 list-inside list-disc space-y-1 text-zinc-300">
              {(data.improvements ?? []).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-medium text-white">
              Recommended Learning Plan
            </h2>
            <p className="mt-2 text-zinc-400 leading-relaxed">
              {data.learning_plan}
            </p>
          </div>

          <div className="mt-10">
            <Button asChild size="lg" className="gap-2">
              <a href={`/api/reports/${id}/pdf`} download>
                Download PDF Report
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
