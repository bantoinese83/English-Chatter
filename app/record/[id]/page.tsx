"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Play, Loader2 } from "lucide-react";

interface Prompt {
  id: string;
  text: string;
  display_order: number;
}

export default function RecordPage() {
  const params = useParams();
  const router = useRouter();
  const registrationId = params.id as string;

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [registration, setRegistration] = useState<{ child_name: string } | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentPrompt = prompts[currentIndex];
  const displayText = currentPrompt?.text.includes("___")
    ? currentPrompt.text.replace("___", registration?.child_name || "...")
    : currentPrompt?.text ?? "";

  const fetchData = useCallback(async () => {
    try {
      const [promptsRes, regRes] = await Promise.all([
        fetch("/api/prompts"),
        fetch(`/api/registrations/${registrationId}`),
      ]);

      if (!promptsRes.ok || !regRes.ok) {
        setError("Could not load data");
        return;
      }

      const [promptsData, regData] = await Promise.all([
        promptsRes.json(),
        regRes.json(),
      ]);
      setPrompts(promptsData);
      setRegistration(regData);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [registrationId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const startRecording = async () => {
    setError(null);
    setRecordedBlob(null);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/webm",
        audioBitsPerSecond: 128000,
      });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (chunksRef.current.length > 0) {
          setRecordedBlob(new Blob(chunksRef.current, { type: "audio/webm" }));
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch (err) {
      const isNotAllowed =
        err instanceof DOMException && err.name === "NotAllowedError";
      const isNotFound =
        err instanceof DOMException && err.name === "NotFoundError";
      if (isNotAllowed) {
        setError("microphone_denied");
      } else if (isNotFound) {
        setError("microphone_not_found");
      } else {
        setError("microphone_error");
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const playRecording = () => {
    if (recordedBlob && audioRef.current) {
      audioRef.current.src = URL.createObjectURL(recordedBlob);
      audioRef.current.play();
    }
  };

  const submitRecording = async () => {
    if (!recordedBlob || !currentPrompt) return;

    setSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("registrationId", registrationId);
      formData.append("promptId", currentPrompt.id);
      formData.append("audio", recordedBlob, "recording.webm");

      const res = await fetch("/api/recordings", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }

      if (currentIndex < prompts.length - 1) {
        setCurrentIndex((i) => i + 1);
        setRecordedBlob(null);
      } else {
        router.push(`/report/${data.assessment_id}`);
      }
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  if (error && !prompts.length) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6">
        <p className="text-red-400">{error}</p>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    );
  }

  if (!currentPrompt) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6">
        <p className="text-zinc-400">No prompts available.</p>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-xl px-6 py-12">
        <Link
          href="/"
          className="text-sm text-zinc-400 hover:text-white transition-colors"
        >
          ← Back to home
        </Link>

        <div className="mt-8">
          <p className="text-sm text-zinc-500">
            Prompt {currentIndex + 1} of {prompts.length}
          </p>
          <h1 className="mt-2 text-xl font-semibold text-white">
            Say this sentence:
          </h1>
          <p className="mt-4 rounded-xl border border-zinc-700 bg-zinc-900/50 p-6 text-lg text-zinc-100">
            {displayText}
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-5 py-4 text-sm">
            {error === "microphone_denied" && (
              <>
                <p className="font-medium text-amber-200">
                  Microphone access was blocked
                </p>
                <p className="mt-2 text-amber-200/90">
                  To record, please allow the microphone:
                </p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-amber-200/80">
                  <li>Click the microphone or lock icon in your browser’s address bar</li>
                  <li>Set “Microphone” to Allow, then refresh the page</li>
                  <li>On iPhone/iPad: Settings → Safari → Microphone → Allow</li>
                </ul>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 border-amber-500/40 text-amber-200 hover:bg-amber-500/20"
                  onClick={() => setError(null)}
                >
                  Try again after allowing
                </Button>
              </>
            )}
            {error === "microphone_not_found" && (
              <>
                <p className="font-medium text-amber-200">No microphone found</p>
                <p className="mt-2 text-amber-200/90">
                  Connect a microphone or headset and refresh the page.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 border-amber-500/40 text-amber-200 hover:bg-amber-500/20"
                  onClick={() => setError(null)}
                >
                  Try again
                </Button>
              </>
            )}
            {error === "microphone_error" && (
              <>
                <p className="font-medium text-amber-200">Recording not available</p>
                <p className="mt-2 text-amber-200/90">
                  Use a secure connection (https:// or localhost) and allow the microphone when asked.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 border-amber-500/40 text-amber-200 hover:bg-amber-500/20"
                  onClick={() => setError(null)}
                >
                  Try again
                </Button>
              </>
            )}
            {!error.startsWith("microphone_") && (
              <p className="text-amber-200/90">{error}</p>
            )}
          </div>
        )}

        <div className="mt-10 flex flex-col items-center gap-6">
          {!recordedBlob ? (
            <>
              <Button
                size="lg"
                className="h-20 w-20 rounded-full"
                onClick={recording ? stopRecording : startRecording}
                disabled={submitting}
              >
                {recording ? (
                  <MicOff className="h-10 w-10" />
                ) : (
                  <Mic className="h-10 w-10" />
                )}
              </Button>
              <p className="text-sm text-zinc-400">
                {recording ? "Tap to stop recording" : "Tap to start recording"}
              </p>
              {!recording && (
                <p className="text-xs text-zinc-500">
                  Your browser may ask for microphone permission — choose Allow.
                </p>
              )}
            </>
          ) : (
            <>
              <audio ref={audioRef} className="hidden" />
              <div className="flex gap-4">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={playRecording}
                  className="gap-2"
                >
                  <Play className="h-4 w-4" />
                  Play back
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setRecordedBlob(null)}
                  disabled={submitting}
                >
                  Record again
                </Button>
                <Button
                  size="lg"
                  onClick={submitRecording}
                  disabled={submitting}
                  className="gap-2"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  Submit
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
