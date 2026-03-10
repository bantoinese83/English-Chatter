import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 12,
    color: "#71717a",
    marginBottom: 24,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 8,
  },
  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  scoreLabel: {
    color: "#71717a",
  },
  scoreValue: {
    fontWeight: 600,
  },
  bar: {
    height: 8,
    backgroundColor: "#27272a",
    borderRadius: 4,
    marginTop: 4,
    marginBottom: 12,
  },
  barFill: {
    height: 8,
    backgroundColor: "#22c55e",
    borderRadius: 4,
  },
  list: {
    marginLeft: 4,
  },
  listItem: {
    marginBottom: 4,
  },
  learningPlan: {
    lineHeight: 1.6,
    color: "#a1a1aa",
  },
});

interface WordLevelItem {
  word: string;
  score: number;
}

interface ReportData {
  student_name: string;
  assessment_date: string;
  scores: {
    pronunciationClarity: number;
    fluency: number;
    speakingConfidence: number;
    listeningResponse: number;
  };
  strengths: string[];
  improvements: string[];
  learning_plan: string;
  word_level?: WordLevelItem[];
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.section}>
      <View style={styles.scoreRow}>
        <Text style={styles.scoreLabel}>{label}</Text>
        <Text style={styles.scoreValue}>{Math.round(value)}%</Text>
      </View>
      <View style={styles.bar}>
        <View
          style={[
            styles.barFill,
            { width: `${Math.min(100, Math.max(0, value))}%` },
          ]}
        />
      </View>
    </View>
  );
}

export function ReportDocument({ data }: { data: ReportData }) {
  const date = new Date(data.assessment_date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>English Chatter</Text>
        <Text style={styles.subtitle}>Speech Assessment Report</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Student</Text>
          <Text>{data.student_name}</Text>
          <Text style={{ color: "#71717a", marginTop: 4 }}>Assessment date: {date}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skill Scores</Text>
          <ScoreBar label="Pronunciation Clarity" value={data.scores.pronunciationClarity ?? 0} />
          <ScoreBar label="Fluency" value={data.scores.fluency ?? 0} />
          <ScoreBar label="Speaking Confidence" value={data.scores.speakingConfidence ?? 0} />
          <ScoreBar label="Listening / Response" value={data.scores.listeningResponse ?? 0} />
        </View>

        {data.word_level && data.word_level.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Word-by-word pronunciation</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
              {data.word_level.map((w, i) => (
                <Text key={i} style={{ fontSize: 10, marginRight: 4 }}>
                  {w.word} ({Math.round(w.score)}%)
                </Text>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Strengths</Text>
          <View style={styles.list}>
            {data.strengths.map((s, i) => (
              <Text key={i} style={styles.listItem}>• {s}</Text>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Areas for Improvement</Text>
          <View style={styles.list}>
            {data.improvements.map((s, i) => (
              <Text key={i} style={styles.listItem}>• {s}</Text>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recommended Learning Plan</Text>
          <Text style={styles.learningPlan}>{data.learning_plan}</Text>
        </View>
      </Page>
    </Document>
  );
}
