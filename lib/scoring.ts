import type { AzurePronunciationResult } from "./azure-speech";

export interface SimplifiedScores {
  speakingConfidence: number;
  pronunciationClarity: number;
  fluency: number;
  listeningResponse: number;
}

export interface AssessmentOutput {
  scores: SimplifiedScores;
  strengths: string[];
  improvements: string[];
  learningPlan: string;
  transcript: string;
}

/**
 * Maps Azure pronunciation assessment output to simplified categories.
 * Default mapping (client can provide custom rules later):
 * - Pronunciation Clarity = accuracyScore
 * - Fluency = fluencyScore
 * - Speaking Confidence = prosodyScore (or average if not available)
 * - Listening/Response = completenessScore
 */
export function convertToSimplifiedScores(
  azure: AzurePronunciationResult
): AssessmentOutput {
  const scores: SimplifiedScores = {
    pronunciationClarity: azure.accuracyScore,
    fluency: azure.fluencyScore,
    listeningResponse: azure.completenessScore,
    speakingConfidence:
      azure.prosodyScore ?? (azure.accuracyScore + azure.fluencyScore) / 2,
  };

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (azure.accuracyScore >= 80) {
    strengths.push("Clear pronunciation of words");
  } else if (azure.accuracyScore < 60) {
    improvements.push("Practice pronouncing individual words more clearly");
  }

  if (azure.fluencyScore >= 80) {
    strengths.push("Good speaking flow and rhythm");
  } else if (azure.fluencyScore < 60) {
    improvements.push("Practice speaking at a steady pace with natural pauses");
  }

  if (azure.completenessScore >= 80) {
    strengths.push("Completed the full response");
  } else if (azure.completenessScore < 80) {
    improvements.push("Try to say the full sentence without skipping words");
  }

  if ((azure.prosodyScore ?? 0) >= 80) {
    strengths.push("Confident and expressive delivery");
  } else if ((azure.prosodyScore ?? 0) < 60) {
    improvements.push("Build confidence by practicing in a comfortable setting");
  }

  if (strengths.length === 0) {
    strengths.push("Willingness to try and speak in English");
  }
  if (improvements.length === 0) {
    improvements.push("Continue practicing regularly for steady improvement");
  }

  const avgScore =
    (scores.pronunciationClarity +
      scores.fluency +
      scores.listeningResponse +
      scores.speakingConfidence) /
    4;

  let learningPlan = "";
  if (avgScore >= 80) {
    learningPlan =
      "Your child is doing well! Consider advancing to more complex sentences and longer passages. Encourage daily practice with new vocabulary.";
  } else if (avgScore >= 60) {
    learningPlan =
      "Focus on the improvement areas above. Practice each prompt 2–3 times per week. Use repetition for difficult words. Consider joining our live sessions for guided practice.";
  } else {
    learningPlan =
      "Start with shorter phrases and build up. Practice the same prompts multiple times until comfortable. We recommend our beginner program with 1:1 support to build confidence.";
  }

  return {
    scores,
    strengths,
    improvements,
    learningPlan,
    transcript: azure.transcript,
  };
}
