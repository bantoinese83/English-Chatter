import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { assessPronunciation } from "@/lib/azure-speech";
import { convertToSimplifiedScores } from "@/lib/scoring";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

export async function POST(request: Request) {
  let tempPath: string | null = null;

  try {
    const formData = await request.formData();
    const registrationId = formData.get("registrationId") as string;
    const promptId = formData.get("promptId") as string;
    const audio = formData.get("audio") as File;

    if (!registrationId || !promptId || !audio) {
      return NextResponse.json(
        { error: "Missing registrationId, promptId, or audio" },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    // Verify registration exists and get child name for prompt 1
    const { data: reg, error: regError } = await supabase
      .from("registrations")
      .select("id, child_name")
      .eq("id", registrationId)
      .single();

    if (regError || !reg) {
      return NextResponse.json(
        { error: "Registration not found" },
        { status: 404 }
      );
    }

    // Get prompt for reference text
    const { data: prompt, error: promptError } = await supabase
      .from("prompts")
      .select("id, text")
      .eq("id", promptId)
      .single();

    if (promptError || !prompt) {
      return NextResponse.json(
        { error: "Prompt not found" },
        { status: 404 }
      );
    }

    let referenceText = prompt.text;
    if (referenceText.includes("___")) {
      referenceText = referenceText.replace("___", reg.child_name);
    }

    // Save uploaded file to temp
    const ext = audio.name?.split(".").pop() || "webm";
    tempPath = path.join(os.tmpdir(), `rec-${Date.now()}.${ext}`);
    const buffer = Buffer.from(await audio.arrayBuffer());
    fs.writeFileSync(tempPath, buffer);

    // Upload to Supabase Storage
    const storagePath = `${registrationId}/${promptId}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("recordings")
      .upload(storagePath, buffer, {
        contentType: audio.type || "audio/webm",
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return NextResponse.json(
        { error: "Failed to save recording" },
        { status: 500 }
      );
    }

    // Call Azure Speech (skip if no credentials - for demo)
    let assessmentOutput;
    let azureRaw: string | null = null;

    if (process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION) {
      try {
        const azureResult = await assessPronunciation(tempPath, referenceText);
        azureRaw = azureResult.jsonResult ?? null;
        assessmentOutput = convertToSimplifiedScores(azureResult);
      } catch (azureErr) {
        console.error("Azure Speech error:", azureErr);
        const message =
          azureErr instanceof Error && azureErr.message.includes("ffmpeg")
            ? azureErr.message
            : "Speech assessment failed. Please try again.";
        return NextResponse.json(
          { error: message },
          { status: 500 }
        );
      }
    } else {
      // Demo mode - mock scores
      assessmentOutput = {
        scores: {
          speakingConfidence: 75,
          pronunciationClarity: 72,
          fluency: 78,
          listeningResponse: 80,
        },
        strengths: ["Willingness to try and speak in English"],
        improvements: ["Continue practicing regularly for steady improvement"],
        learningPlan:
          "Focus on the improvement areas above. Practice each prompt 2–3 times per week.",
        transcript: "(Demo mode - add AZURE_SPEECH_KEY and AZURE_SPEECH_REGION for real assessment)",
      };
    }

    // Insert recording
    const { data: recording, error: recError } = await supabase
      .from("recordings")
      .insert({
        registration_id: registrationId,
        prompt_id: promptId,
        audio_storage_path: storagePath,
        azure_raw_json: azureRaw ? JSON.parse(azureRaw) : null,
      })
      .select("id")
      .single();

    if (recError) {
      console.error("Recording insert error:", recError);
      return NextResponse.json(
        { error: "Failed to save recording" },
        { status: 500 }
      );
    }

    // Insert assessment
    const { data: assessment, error: assessError } = await supabase
      .from("assessments")
      .insert({
        recording_id: recording.id,
        pronunciation_score: assessmentOutput.scores.pronunciationClarity,
        fluency_score: assessmentOutput.scores.fluency,
        confidence_score: assessmentOutput.scores.speakingConfidence,
        listening_score: assessmentOutput.scores.listeningResponse,
        transcript: assessmentOutput.transcript,
        strengths: assessmentOutput.strengths,
        improvements: assessmentOutput.improvements,
        learning_plan: assessmentOutput.learningPlan,
      })
      .select("id")
      .single();

    if (assessError) {
      console.error("Assessment insert error:", assessError);
      return NextResponse.json(
        { error: "Failed to save assessment" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      assessment_id: assessment.id,
      recording_id: recording.id,
      scores: assessmentOutput.scores,
      strengths: assessmentOutput.strengths,
      improvements: assessmentOutput.improvements,
      learning_plan: assessmentOutput.learningPlan,
      transcript: assessmentOutput.transcript,
    });
  } catch (err) {
    console.error("Recordings API error:", err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  } finally {
    if (tempPath && fs.existsSync(tempPath)) {
      try {
        fs.unlinkSync(tempPath);
      } catch {
        // ignore
      }
    }
  }
}
