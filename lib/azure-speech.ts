import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import ffmpeg from "fluent-ffmpeg";

// Use ffmpeg-static binary only if the path exists (avoids ENOENT when path is wrong e.g. /ROOT/...)
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- dynamic require for optional ffmpeg path
  const ffmpegStatic = require("ffmpeg-static");
  const p = typeof ffmpegStatic === "string" ? ffmpegStatic : ffmpegStatic?.default;
  if (p && fs.existsSync(p)) {
    ffmpeg.setFfmpegPath(p);
  }
} catch {
  // ignore; fluent-ffmpeg will use system ffmpeg from PATH (e.g. brew install ffmpeg)
}

export interface AzurePronunciationResult {
  accuracyScore: number;
  fluencyScore: number;
  completenessScore: number;
  pronunciationScore: number;
  prosodyScore?: number;
  transcript: string;
  words?: Array<{
    word: string;
    accuracyScore: number;
    errorType?: string;
  }>;
  jsonResult?: string;
}

async function ensureWav(inputPath: string): Promise<string> {
  const ext = path.extname(inputPath).toLowerCase();
  if (ext === ".wav") return inputPath;

  const wavPath = path.join(os.tmpdir(), `audio-${Date.now()}.wav`);
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .toFormat("wav")
      .audioFrequency(16000)
      .audioChannels(1)
      .on("end", () => resolve(wavPath))
      .on("error", (err) => {
        const msg = err?.message ?? String(err);
        if (msg.includes("ENOENT") || msg.includes("spawn")) {
          reject(
            new Error(
              "ffmpeg not found. Install it (e.g. brew install ffmpeg on macOS) to convert browser audio."
            )
          );
        } else {
          reject(err);
        }
      })
      .save(wavPath);
  });
}

/**
 * Assess pronunciation using Azure Speech REST API.
 * Uses REST instead of SDK to avoid bundling issues (id is not a function) in Next.js.
 */
export async function assessPronunciation(
  audioFilePath: string,
  referenceText: string
): Promise<AzurePronunciationResult> {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;

  if (!key || !region) {
    throw new Error("AZURE_SPEECH_KEY and AZURE_SPEECH_REGION must be set");
  }

  const wavPath = await ensureWav(audioFilePath);
  const audioBuffer = fs.readFileSync(wavPath);

  const pronParams = {
    ReferenceText: referenceText,
    GradingSystem: "HundredMark",
    Granularity: "Word",
    Dimension: "Comprehensive",
    EnableProsodyAssessment: true,
  };
  const pronHeader = Buffer.from(JSON.stringify(pronParams)).toString("base64");

  const endpoint = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
      "Pronunciation-Assessment": pronHeader,
      Accept: "application/json",
    },
    body: audioBuffer,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Azure Speech API error ${response.status}: ${text}`);
  }

  const data = (await response.json()) as {
    RecognitionStatus?: string;
    DisplayText?: string;
    NBest?: Array<{
      Display?: string;
      AccuracyScore?: number;
      FluencyScore?: number;
      CompletenessScore?: number;
      ProsodyScore?: number;
      PronScore?: number;
      Words?: Array<{
        Word?: string;
        AccuracyScore?: number;
        ErrorType?: string;
      }>;
    }>;
  };

  if (data.RecognitionStatus !== "Success") {
    throw new Error(
      `Recognition failed: ${data.RecognitionStatus ?? "Unknown"}`
    );
  }

  const best = data.NBest?.[0];
  if (!best) {
    throw new Error("No recognition result returned");
  }

  const words = best.Words?.map((w) => ({
    word: w.Word ?? "",
    accuracyScore: w.AccuracyScore ?? 0,
    errorType: w.ErrorType,
  }));

  return {
    accuracyScore: best.AccuracyScore ?? 0,
    fluencyScore: best.FluencyScore ?? 0,
    completenessScore: best.CompletenessScore ?? 0,
    pronunciationScore: best.PronScore ?? best.AccuracyScore ?? 0,
    prosodyScore: best.ProsodyScore,
    transcript: data.DisplayText ?? best.Display ?? "",
    words,
    jsonResult: JSON.stringify(data),
  };
}
