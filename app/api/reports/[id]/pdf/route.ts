import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { ReportDocument } from "@/lib/pdf-generator";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";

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
    return NextResponse.json(
      { error: "Report not found" },
      { status: 404 }
    );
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

  type AzureWord = { Word?: string; AccuracyScore?: number; ErrorType?: string };
  const azureRaw = record?.azure_raw_json as
    | { NBest?: Array<{ Words?: AzureWord[] }> }
    | null
    | undefined;
  const wordLevel =
    azureRaw?.NBest?.[0]?.Words?.map((w) => ({
      word: w.Word ?? "",
      score: w.AccuracyScore ?? 0,
    })) ?? [];

  const reportData = {
    student_name: studentName,
    assessment_date: data.created_at,
    scores: {
      pronunciationClarity: data.pronunciation_score ?? 0,
      fluency: data.fluency_score ?? 0,
      speakingConfidence: data.confidence_score ?? 0,
      listeningResponse: data.listening_score ?? 0,
    },
    strengths: data.strengths ?? [],
    improvements: data.improvements ?? [],
    learning_plan: data.learning_plan ?? "",
    word_level: wordLevel,
  };

  try {
    const doc = React.createElement(ReportDocument, { data: reportData });
    // @react-pdf/renderer expects DocumentProps at root; ReportDocument wraps Document
    const buffer = await renderToBuffer(doc as Parameters<typeof renderToBuffer>[0]);
    const body =
      buffer instanceof Uint8Array
        ? buffer
        : new Uint8Array(buffer as ArrayBuffer);

    return new Response(body as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="english-chatter-report-${id}.pdf"`,
      },
    });
  } catch (err) {
    console.error("PDF generation error:", err);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
