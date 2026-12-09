import type { ScoreResult } from '../hooks/use_scoring';
import type { MoodEntry } from '../types/mood_history';

const DAY_MS = 24 * 60 * 60 * 1000;

function phq9Severity(score: number): ScoreResult['severity']['phq9'] {
  return score >= 20 ? 'severe' : score >= 15 ? 'moderately_severe' : score >= 10 ? 'moderate' : score >= 5 ? 'mild' : 'minimal';
}

function gad7Severity(score: number): ScoreResult['severity']['gad7'] {
  return score >= 15 ? 'severe' : score >= 10 ? 'moderate' : score >= 5 ? 'mild' : 'minimal';
}

// Dựng lại điểm từ lần check-in gần nhất (trong 7 ngày) để AI biết bối cảnh. Quá cũ thì coi như chưa có.
export function scoresFromEntry(entry: MoodEntry | undefined): ScoreResult | null {
  if (!entry || Date.now() - new Date(entry.timestamp).getTime() > 7 * DAY_MS) {
    return null;
  }

  const phq9 = entry.phq9 ?? 0;
  const gad7 = entry.gad7 ?? 0;

  return {
    gad7,
    highItems: entry.highItems,
    isCrisis: entry.isCrisis,
    needsDeepScreen: entry.phq9 !== null,
    phq9,
    severity: { gad7: gad7Severity(gad7), phq9: phq9Severity(phq9) },
    who5_pct: entry.who5_pct,
    who5_raw: entry.who5_pct / 4,
  };
}
