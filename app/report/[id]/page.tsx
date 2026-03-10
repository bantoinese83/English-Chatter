import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createServiceClient } from "@/lib/supabase/server";
import { ArrowLeft, Download, CheckCircle2, Target, BookOpen } from "lucide-react";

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
        azure_raw_json,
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

  type RecordingsRow =
    | {
        azure_raw_json?: unknown;
        registrations: { child_name: string } | { child_name: string }[] | null;
      }
    | null;
  const recordings = data.recordings as RecordingsRow[] | RecordingsRow;
  const record = Array.isArray(recordings) ? recordings[0] : recordings;
  const reg = record?.registrations;
  const studentName =
    (Array.isArray(reg) ? reg[0]?.child_name : reg?.child_name) ?? "Student";
  const date = new Date(data.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const scores = [
    {
      label: "Pronunciation Clarity",
      value: data.pronunciation_score ?? 0,
      icon: CheckCircle2,
    },
    { label: "Fluency", value: data.fluency_score ?? 0, icon: BookOpen },
    {
      label: "Speaking Confidence",
      value: data.confidence_score ?? 0,
      icon: Target,
    },
    {
      label: "Listening / Response",
      value: data.listening_score ?? 0,
      icon: CheckCircle2,
    },
  ];

  const getScoreColor = (value: number) => {
    if (value >= 80) return "text-emerald-400";
    if (value >= 60) return "text-amber-400";
    return "text-zinc-400";
  };

  type AzureWord = { Word?: string; AccuracyScore?: number; ErrorType?: string };
  const azureRaw = record?.azure_raw_json as
    | { NBest?: Array<{ Words?: AzureWord[] }> }
    | null
    | undefined;
  const wordLevel =
    azureRaw?.NBest?.[0]?.Words?.map((w) => ({
      word: w.Word ?? "",
      score: w.AccuracyScore ?? 0,
      errorType: w.ErrorType,
    })) ?? [];

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-2xl px-6 py-12 md:py-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="mt-10 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-8 md:p-10">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-semibold text-white md:text-3xl">
              Speech Assessment Report
            </h1>
            <p className="text-zinc-400">
              {studentName} • {date}
            </p>
          </div>

          <div className="mt-10">
            <h2 className="text-lg font-medium text-white">Skill Scores</h2>
            <div className="mt-6 space-y-6">
              {scores.map((s) => (
                <div key={s.label}>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-zinc-400">
                      <s.icon className="h-4 w-4 text-emerald-500/70" />
                      {s.label}
                    </span>
                    <span
                      className={`font-semibold ${getScoreColor(s.value)}`}
                    >
                      {Math.round(s.value)}%
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.max(0, s.value))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {wordLevel.length > 0 && (
            <div className="mt-10">
              <h2 className="text-lg font-medium text-white">
                Word-by-word pronunciation
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Each word is scored for clarity. Green: strong, amber: practice
                more, gray: needs focus.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {wordLevel.map((w, i) => {
                  const score = w.score;
                  const colorClass =
                    score >= 80
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                      : score >= 60
                        ? "bg-amber-500/15 text-amber-400 border-amber-500/40"
                        : "bg-zinc-700/50 text-zinc-400 border-zinc-600/50";
                  return (
                    <span
                      key={i}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-medium ${colorClass}`}
                      title={
                        w.errorType
                          ? `Score: ${Math.round(score)}% • ${w.errorType}`
                          : `Score: ${Math.round(score)}%`
                      }
                    >
                      {w.word}
                      <span className="text-xs opacity-80">
                        {Math.round(score)}%
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-10">
            <h2 className="text-lg font-medium text-white">Strengths</h2>
            <ul className="mt-3 space-y-2">
              {(data.strengths ?? []).map((s: string, i: number) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-zinc-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500/80" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10">
            <h2 className="text-lg font-medium text-white">
              Areas for Improvement
            </h2>
            <ul className="mt-3 space-y-2">
              {(data.improvements ?? []).map((s: string, i: number) => (
                <li key={i} className="flex items-start gap-2 text-zinc-300">
                  <Target className="mt-0.5 h-4 w-4 shrink-0 text-amber-500/80" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10">
            <h2 className="text-lg font-medium text-white">
              Recommended Learning Plan
            </h2>
            <p className="mt-3 leading-relaxed text-zinc-400">
              {data.learning_plan}
            </p>
          </div>

          <div className="mt-12">
            <Button
              asChild
              size="lg"
              className="gap-2 bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
            >
              <a href={`/api/reports/${id}/pdf`} download>
                <Download className="h-4 w-4" />
                Download PDF Report
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
