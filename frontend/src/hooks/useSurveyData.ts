import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:8000/api/v1";
const REFRESH_INTERVAL = 60_000;

export interface AxisEval {
  grade: "A" | "B" | "C" | "D";
  color: string;
  title: string;
  text: string;
}

export interface AxisScores {
  past: number | null;
  present: number | null;
  future_plan: number | null;
  anxiety: number | null;
  financial: number | null;
  economic_anxiety: number | null;
  past_detail: Record<string, number | null>;
  present_detail: Record<string, number | null>;
  future_detail: Record<string, number | null>;
  financial_detail: Record<string, number | null>;
}

export interface SurveyAnalytics {
  total: number;
  overall_score: number | null;
  avg_age: number | null;
  sport_counts: Record<string, number>;
  gender_counts: Record<string, number>;
  axis_averages: {
    past: number | null;
    present: number | null;
    future_plan: number | null;
    anxiety: number | null;
    financial: number | null;
    economic_anxiety: number | null;
  };
  overall_evals: {
    past: AxisEval;
    present: AxisEval;
    future: AxisEval;
    financial: AxisEval;
  };
  grade_distribution: Record<string, Record<string, number>>;
  score_averages: Record<string, number | null>;
  score_distributions: Record<string, Record<string, number>>;
  alert_athletes: Array<{
    name: string;
    sport: string;
    past_grade: string;
    present_grade: string;
    future_grade: string;
    financial_grade: string;
    past_score: number | null;
    present_score: number | null;
    anxiety: number | null;
    financial_score: number | null;
    overall_score: number | null;
  }>;
}

export interface SurveyResponse {
  timestamp: string;
  name: string;
  email: string;
  age: number | null;
  gender: string;
  sport: string;
  career_years: number | null;
  scores: Record<string, number | null>;
  axis_scores: AxisScores;
  axis_evals: {
    past: AxisEval;
    present: AxisEval;
    future: AxisEval;
    financial: AxisEval;
  };
}

export interface AthleteProgress {
  athlete_id: string;
  total_sessions: number;
  completed_sessions: number;
  progress_percentage: number;
  avg_session_score: number | null;
  sessions: Array<{
    session_number: number;
    status: string;
    session_date: string | null;
    score: number | null;
  }>;
}

export function useSurveyAnalytics() {
  const [data, setData]               = useState<SurveyAnalytics | null>(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(`${API_BASE}/survey/analytics`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData(await res.json());
      setLastUpdated(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "取得失敗");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_INTERVAL);
    return () => clearInterval(timer);
  }, [load]);

  return { data, loading, error, lastUpdated, refresh: load };
}

export function useSurveyResponses() {
  const [data, setData]       = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/survey/responses`)
      .then(r => r.json())
      .then(j => { setData(j.responses ?? []); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  return { data, loading, error };
}

export interface AthleteRecord {
  id: string;
  full_name: string;
  sport: string;
  status: string;
  email: string | null;
}

export function useAthleteByName(name: string | null) {
  const [data, setData]       = useState<AthleteRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    if (!name) { setData(null); return; }
    setLoading(true);
    setError(null);
    fetch(`${API_BASE}/athletes/?name=${encodeURIComponent(name)}&limit=1`)
      .then(r => r.json())
      .then(j => {
        const list = j.athletes ?? [];
        setData(list[0] ?? null);
        setLoading(false);
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [name]);

  return { data, loading, error };
}

export function useAthleteProgress(athleteId: string | null) {
  const [data, setData]       = useState<AthleteProgress | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    if (!athleteId) { setData(null); return; }
    setLoading(true);
    setError(null);
    fetch(`${API_BASE}/consultations/athlete/${athleteId}/progress`)
      .then(r => r.json())
      .then(j => { setData(j); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [athleteId]);

  return { data, loading, error };
}

export function useAthleteSurvey(name: string | null) {
  const [data, setData]       = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    if (!name) { setData([]); return; }
    setLoading(true);
    setError(null);
    fetch(`${API_BASE}/survey/athlete/${encodeURIComponent(name)}`)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(j => {
        const arr: SurveyResponse[] = Array.isArray(j) ? j : [j];
        setData(arr);
        setLoading(false);
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [name]);

  return { data, loading, error };
}
