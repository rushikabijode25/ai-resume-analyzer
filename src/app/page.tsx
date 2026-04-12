'use client';

import { useState, useCallback } from 'react';
import {
  UploadCloud, FileText, CheckCircle, XCircle, AlertTriangle,
  Loader2, Sparkles, TrendingUp, Award, Target, Lightbulb,
  ChevronRight, BarChart2, ArrowRight, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

interface AnalysisResult {
  atsScore: number;
  decision: string;
  feedback: string;
  seniorityLevel: string;
  matchingSkills: string[];
  missingSkills: string[];
  improvements: string[];
  experienceYears: number;
}

const DECISION_CONFIG: Record<string, { color: string; bg: string; border: string; icon: string }> = {
  'Highly Recommended': { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/25', icon: '🏆' },
  'Recommended':        { color: 'text-sky-400',     bg: 'bg-sky-500/10',     border: 'border-sky-500/25',     icon: '✅' },
  'Neutral':            { color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/25',   icon: '⚠️' },
  'Needs Improvement':  { color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/25',     icon: '❌' },
};

const PROCESS_STEPS = ['Extracting Content', 'NLP Keyword Analysis', 'Querying Gemini AI', 'Generating Report'];

const CIRCUMFERENCE = 2 * Math.PI * 54;

function ScoreRing({ score }: { score: number }) {
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
  const textColor = score >= 80 ? 'text-emerald-400' : score >= 60 ? 'text-amber-400' : 'text-red-400';
  const offset = CIRCUMFERENCE - (CIRCUMFERENCE * score) / 100;

  return (
    <div className="relative w-40 h-40 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" stroke="#1f1f2e" strokeWidth="10" fill="none" />
        <motion.circle
          cx="60" cy="60" r="54"
          stroke={color}
          strokeWidth="10" fill="none"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: `drop-shadow(0 0 8px ${color}60)` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <motion.span
          className={clsx('text-4xl font-bold tabular-nums', textColor)}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
        >
          {score}
        </motion.span>
        <span className="text-xs text-neutral-500 tracking-widest uppercase mt-0.5">/ 100</span>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');

  const loadFile = (file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => setResumeText((e.target?.result as string) || '');
    reader.readAsText(file);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) loadFile(file);
  }, []);

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      setError('Please provide both a resume and a job description to proceed.');
      return;
    }
    setError('');
    setResult(null);
    setIsAnalyzing(true);
    setStepIndex(0);

    // Animate through steps
    const stepTimer = setInterval(() => {
      setStepIndex(prev => {
        if (prev >= PROCESS_STEPS.length - 1) { clearInterval(stepTimer); return prev; }
        return prev + 1;
      });
    }, 900);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, jobDescription }),
      });
      if (!res.ok) throw new Error('Analysis failed');
      const data = await res.json();
      clearInterval(stepTimer);
      setResult(data);
    } catch (err: any) {
      clearInterval(stepTimer);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsAnalyzing(false);
      setStepIndex(-1);
    }
  };

  const decisionConfig = result ? (DECISION_CONFIG[result.decision] ?? DECISION_CONFIG['Neutral']) : null;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Gradient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-4"
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center shadow-xl shadow-indigo-500/30">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">AI Resume Analyzer</h1>
              <p className="text-neutral-500 text-sm mt-0.5">
                Google Gemini AI &nbsp;·&nbsp; Apache OpenNLP &nbsp;·&nbsp; ATS Scoring System
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm font-medium">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span>AI Engine Active</span>
          </div>
        </motion.header>

        {/* Main Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">

          {/* ── INPUT PANEL ── */}
          <motion.div
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="xl:col-span-2 space-y-5"
          >
            {/* Upload */}
            <div className="bg-[#111118] border border-neutral-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-4 flex items-center">
                <FileText className="w-3.5 h-3.5 mr-2 text-indigo-400" /> Resume Upload
              </h2>
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                className={clsx(
                  'relative flex flex-col items-center justify-center w-full h-36 rounded-xl border-2 border-dashed transition-all cursor-pointer',
                  isDragging
                    ? 'border-indigo-400 bg-indigo-500/10 scale-[1.02]'
                    : 'border-neutral-700 hover:border-indigo-600 hover:bg-neutral-800/30'
                )}
              >
                <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer">
                  <UploadCloud className={clsx('w-8 h-8 mb-2 transition-colors', isDragging ? 'text-indigo-400' : 'text-neutral-600')} />
                  <p className="text-sm text-neutral-400 text-center px-4">
                    <span className="font-semibold text-white">Drag & drop</span> or click to upload
                  </p>
                  <p className="text-xs text-neutral-600 mt-1">PDF or TXT</p>
                  <input type="file" className="hidden" accept=".pdf,.txt,.doc,.docx" onChange={(e) => { if (e.target.files?.[0]) loadFile(e.target.files[0]); }} />
                </label>
              </div>

              <AnimatePresence>
                {fileName && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mt-3">
                    <div className="flex items-center p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                      <CheckCircle className="w-4 h-4 text-emerald-400 mr-2 flex-shrink-0" />
                      <span className="text-sm text-white truncate">{fileName}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="text-xs text-neutral-600 mt-4 mb-2">Or paste resume text:</p>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                rows={5}
                placeholder="John Doe | Senior Java Developer&#10;5+ years of experience in Spring Boot, Microservices..."
                className="w-full bg-neutral-900 border border-neutral-700 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-neutral-200 outline-none resize-none transition-colors placeholder:text-neutral-700"
              />
            </div>

            {/* Job Description */}
            <div className="bg-[#111118] border border-neutral-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-4 flex items-center">
                <Target className="w-3.5 h-3.5 mr-2 text-purple-400" /> Target Job Description
              </h2>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={7}
                placeholder="We are looking for a Senior Java Developer with 5+ years experience in Spring Boot, Kubernetes, Docker, and Microservices architecture..."
                className="w-full bg-neutral-900 border border-neutral-700 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-neutral-200 outline-none resize-none transition-colors placeholder:text-neutral-700"
              />
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-start p-4 bg-red-500/10 border border-red-500/25 rounded-xl text-sm text-red-400">
                  <XCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* CTA */}
            <motion.button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !resumeText.trim() || !jobDescription.trim()}
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              className="w-full py-4 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-neutral-800 disabled:to-neutral-800 disabled:text-neutral-600 text-white rounded-2xl font-bold text-sm transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center space-x-2"
            >
              {isAnalyzing ? (
                <><Loader2 className="w-5 h-5 animate-spin" /><span>{PROCESS_STEPS[stepIndex] || 'Analyzing...'}</span></>
              ) : (
                <><Sparkles className="w-5 h-5" /><span>Analyze Resume</span><ArrowRight className="w-4 h-4" /></>
              )}
            </motion.button>
          </motion.div>

          {/* ── RESULTS PANEL ── */}
          <div className="xl:col-span-3">
            <AnimatePresence mode="wait">

              {/* Idle */}
              {!result && !isAnalyzing && (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="h-full min-h-[600px] rounded-2xl border-2 border-dashed border-neutral-800 flex flex-col items-center justify-center text-neutral-600 space-y-5">
                  <div className="w-20 h-20 rounded-2xl border border-neutral-800 bg-neutral-900/50 flex items-center justify-center">
                    <BarChart2 className="w-10 h-10 opacity-30" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="font-semibold text-neutral-500">Analysis results will appear here</p>
                    <p className="text-sm text-neutral-700">Fill in both fields on the left and click Analyze</p>
                  </div>
                </motion.div>
              )}

              {/* Loading */}
              {isAnalyzing && (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="min-h-[600px] rounded-2xl border border-neutral-800 bg-[#111118] flex flex-col items-center justify-center space-y-10 p-12">
                  <div className="relative flex items-center justify-center">
                    <div className="w-28 h-28 rounded-full border-4 border-neutral-800" />
                    <div className="w-28 h-28 rounded-full border-4 border-transparent border-t-indigo-500 animate-spin absolute" style={{ filter: 'drop-shadow(0 0 12px #6366f1)' }} />
                    <Sparkles className="w-10 h-10 text-indigo-400 absolute animate-pulse" />
                  </div>
                  <div className="space-y-4 w-full max-w-sm">
                    {PROCESS_STEPS.map((step, i) => (
                      <motion.div key={step} className="flex items-center space-x-4"
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                        <div className={clsx('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all',
                          i < stepIndex ? 'bg-emerald-500/20 border border-emerald-500/40' :
                          i === stepIndex ? 'bg-indigo-500/20 border border-indigo-500/40' :
                          'bg-neutral-800 border border-neutral-700'
                        )}>
                          {i < stepIndex ? <CheckCircle className="w-4 h-4 text-emerald-400" /> :
                           i === stepIndex ? <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" /> :
                           <span className="text-xs text-neutral-600">{i + 1}</span>}
                        </div>
                        <span className={clsx('text-sm font-medium transition-colors',
                          i < stepIndex ? 'text-emerald-400' : i === stepIndex ? 'text-white' : 'text-neutral-600'
                        )}>{step}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Results */}
              {result && !isAnalyzing && (
                <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  className="space-y-5">

                  {/* Row 1: Score + Decision */}
                  <div className="grid grid-cols-2 gap-5">
                    <div className="bg-[#111118] border border-neutral-800 rounded-2xl p-6 shadow-xl flex flex-col items-center space-y-2">
                      <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest">ATS Score</p>
                      <ScoreRing score={result.atsScore} />
                      <p className="text-xs text-neutral-600">Applicant Tracking Score</p>
                    </div>

                    <div className="bg-[#111118] border border-neutral-800 rounded-2xl p-6 shadow-xl space-y-5">
                      <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Verdict</p>
                      {decisionConfig && (
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                          className={clsx('inline-flex items-center px-3 py-2 rounded-xl text-sm font-bold border', decisionConfig.color, decisionConfig.bg, decisionConfig.border)}>
                          <Award className="w-4 h-4 mr-2" />
                          {result.decision}
                        </motion.div>
                      )}
                      <div className="space-y-3 text-sm">
                        {[
                          { label: 'Seniority', value: result.seniorityLevel },
                          { label: 'Experience', value: `${result.experienceYears}+ years` },
                          { label: 'Skills Matched', value: `${result.matchingSkills.length} / ${result.matchingSkills.length + result.missingSkills.length}`, highlight: true },
                        ].map(({ label, value, highlight }) => (
                          <div key={label} className="flex items-center justify-between">
                            <span className="text-neutral-500">{label}</span>
                            <span className={clsx('font-semibold', highlight ? 'text-emerald-400' : 'text-white')}>{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Gemini Feedback */}
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                    className="bg-[#111118] border border-neutral-800 rounded-2xl p-6 shadow-xl">
                    <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-4 flex items-center">
                      <Sparkles className="w-3.5 h-3.5 mr-2 text-indigo-400" /> Gemini AI Feedback
                    </p>
                    <p className="text-neutral-300 text-sm leading-relaxed bg-neutral-900/60 rounded-xl p-4 border border-neutral-700/50 italic">
                      "{result.feedback}"
                    </p>
                  </motion.div>

                  {/* NLP Skills */}
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="bg-[#111118] border border-neutral-800 rounded-2xl p-6 shadow-xl">
                    <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-5 flex items-center">
                      <TrendingUp className="w-3.5 h-3.5 mr-2 text-purple-400" /> NLP Skill Extraction
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3 flex items-center">
                          <CheckCircle className="w-3 h-3 mr-1.5" /> Matched Keywords
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {result.matchingSkills.length > 0
                            ? result.matchingSkills.map(s => (
                                <span key={s} className="px-2.5 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-lg text-xs font-semibold">{s}</span>
                              ))
                            : <span className="text-neutral-600 text-sm">None detected</span>
                          }
                        </div>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-3 flex items-center">
                          <AlertTriangle className="w-3 h-3 mr-1.5" /> Missing Keywords
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {result.missingSkills.length > 0
                            ? result.missingSkills.map(s => (
                                <span key={s} className="px-2.5 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/20 rounded-lg text-xs font-semibold">{s}</span>
                              ))
                            : <span className="text-emerald-400 text-sm font-medium">✓ All required skills present</span>
                          }
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Improvements */}
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                    className="bg-[#111118] border border-neutral-800 rounded-2xl p-6 shadow-xl">
                    <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-4 flex items-center">
                      <Lightbulb className="w-3.5 h-3.5 mr-2 text-amber-400" /> Actionable Improvements
                    </p>
                    <div className="space-y-3">
                      {result.improvements.map((tip, i) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.07 }}
                          className="flex items-start space-x-3">
                          <div className="w-5 h-5 rounded-full bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <ChevronRight className="w-3 h-3 text-indigo-400" />
                          </div>
                          <p className="text-sm text-neutral-300 leading-relaxed">{tip}</p>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>

                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-xs text-neutral-700 pb-6">
          AI Resume Analyzer · Built with Java Spring Boot, Apache OpenNLP & Google Gemini · 2026
        </footer>
      </div>
    </div>
  );
}
