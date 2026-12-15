import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Check, Info, Loader2, X } from 'lucide-react';
import AppHeader from '../components/layout/AppHeader.jsx';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { AiError } from '../components/ai/AiResult.jsx';
import { TextArea } from '../components/editor/FieldRenderer.jsx';
import useAiAction from '../hooks/useAiAction.js';
import api, { getErrorMessage } from '../lib/api.js';

const PRIORITY_BADGE = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-slate-100 text-slate-600',
};
const MISSING_CHIP = {
  high: 'bg-red-50 text-red-700 ring-red-200',
  medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  low: 'bg-slate-50 text-slate-600 ring-slate-200',
};
const STATUS_ICON = {
  ok: <Check size={16} className="text-emerald-600" />,
  weak: <AlertTriangle size={16} className="text-amber-600" />,
  missing: <X size={16} className="text-red-600" />,
};

function ScoreRing({ score }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const color = score >= 80 ? '#059669' : score >= 60 ? '#7c3aed' : score >= 40 ? '#d97706' : '#dc2626';
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" role="img" aria-label={`Estimated score ${score} out of 100`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
      <circle
        cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform="rotate(-90 60 60)"
      />
      <text x="60" y="68" textAnchor="middle" fontSize="28" fontWeight="800" fill="#0f172a">{score}</text>
    </svg>
  );
}

function Card({ title, children }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-100">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Results({ a }) {
  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-100">
        <div className="flex flex-wrap items-center gap-5">
          <ScoreRing score={a.score} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">
              Estimated ATS-readiness score
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{a.label}</p>
            <p className="mt-1 text-sm text-slate-600">
              {a.stats.words} words, {a.stats.bullets} bullet points
              {a.keywords.matchRate !== null && `, ${a.keywords.matchRate}% keyword match`}
            </p>
          </div>
        </div>
        <p className="mt-4 flex gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
          <Info size={14} className="mt-0.5 shrink-0" /> {a.disclaimer}
        </p>
        <div className="mt-4 space-y-2.5">
          {a.breakdown.map((b) => (
            <div key={b.key}>
              <div className="flex justify-between text-xs text-slate-600">
                <span>{b.label}</span>
                <span>{b.percent}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-violet-500" style={{ width: `${b.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <Card title="Keywords from the job description">
        {a.keywords.note && <p className="text-sm text-slate-500">{a.keywords.note}</p>}
        {a.keywords.matched.length > 0 && (
          <>
            <p className="text-xs font-semibold text-emerald-700">Found in your resume</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {a.keywords.matched.map((k) => (
                <span key={k.term} className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                  {k.term}
                </span>
              ))}
            </div>
          </>
        )}
        {a.keywords.missing.length > 0 && (
          <>
            <p className="mt-4 text-xs font-semibold text-red-700">Not found</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {a.keywords.missing.map((k) => (
                <span key={k.term} className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ${MISSING_CHIP[k.importance]}`}>
                  {k.term}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Redder means mentioned more often or more important. Add a term only if it is true for you.
            </p>
          </>
        )}
      </Card>

      <Card title="Suggestions">
        {a.suggestions.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing major to fix. Nice work.</p>
        ) : (
          <ul className="space-y-2.5">
            {a.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-800">
                <span className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_BADGE[s.priority]}`}>
                  {s.priority}
                </span>
                <span><span className="font-semibold">{s.area}: </span>{s.tip}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Section checklist">
        <ul className="space-y-2">
          {a.sections.map((s) => (
            <li key={s.key} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5">{STATUS_ICON[s.status]}</span>
              <span><span className="font-semibold text-slate-900">{s.label}: </span><span className="text-slate-600">{s.note}</span></span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Formatting checks">
        {a.formatIssues.length === 0 ? (
          <p className="text-sm text-slate-500">No formatting issues found.</p>
        ) : (
          <ul className="space-y-2">
            {a.formatIssues.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <AlertTriangle size={16} className={`mt-0.5 shrink-0 ${f.severity === 'medium' ? 'text-amber-600' : 'text-slate-400'}`} />
                {f.message}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export default function AtsCheck() {
  const { id } = useParams();
  const [title, setTitle] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/resumes/${id}`)
      .then((res) => !cancelled && setTitle(res.data.resume.title))
      .catch((err) => !cancelled && setLoadError(getErrorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const run = useAiAction(async () => {
    const { data } = await api.post('/ats/analyze', { resumeId: id, jobDescription: jobDescription.trim() });
    return data.analysis;
  });

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
        <p className="text-slate-700">{loadError}</p>
        <Button to="/dashboard">Back to dashboard</Button>
      </div>
    );
  }
  if (title === null) return <Spinner fullPage />;

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />
      <main>
        <Container className="py-8">
          <Link to={`/resumes/${id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-violet-700">
            <ArrowLeft size={16} /> Back to editor
          </Link>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">ATS check</h1>
          <p className="mt-1 text-slate-600">
            Checking <span className="font-semibold">{title}</span>. Paste a job description to see keyword
            matches, or analyze without one to check structure only.
          </p>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-2 lg:sticky lg:top-20">
              <TextArea
                id="jd"
                label="Job description (optional)"
                rows={14}
                maxLength={8000}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                hint={`${jobDescription.length}/8000 characters`}
                placeholder="Paste the full job posting here…"
              />
              <Button onClick={() => run.start()} disabled={run.loading} className="w-full">
                {run.loading && <Loader2 size={16} className="animate-spin" />}
                {run.loading ? 'Analyzing…' : 'Analyze resume'}
              </Button>
              <AiError message={run.error} onDismiss={run.clear} onRetry={run.retry} />
              <p className="text-xs text-slate-500">
                This checks your <strong>saved</strong> resume and uses no AI, so it is free and gives the same result every time.
              </p>
            </div>

            <div className="lg:col-span-3">
              {run.result ? (
                <Results a={run.result} />
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  Results will appear here.
                </div>
              )}
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}