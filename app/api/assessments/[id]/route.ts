import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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
        id,
        registrations (
          child_name
        )
      )
    `
    )
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Assessment not found" },
      { status: 404 }
    );
  }

  type RecordingsRow =
    | { registrations: { child_name: string } | { child_name: string }[] | null }
    | null;
  const recordings = data.recordings as RecordingsRow[] | RecordingsRow;
  const record = Array.isArray(recordings) ? recordings[0] : recordings;
  const reg = record?.registrations;
  const studentName =
    (Array.isArray(reg) ? reg[0]?.child_name : reg?.child_name) ?? "Student";

  return NextResponse.json({
    id: data.id,
    student_name: studentName,
    assessment_date: data.created_at,
    scores: {
      pronunciationClarity: data.pronunciation_score,
      fluency: data.fluency_score,
      speakingConfidence: data.confidence_score,
      listeningResponse: data.listening_score,
    },
    transcript: data.transcript,
    strengths: data.strengths ?? [],
    improvements: data.improvements ?? [],
    learning_plan: data.learning_plan,
  });
}
