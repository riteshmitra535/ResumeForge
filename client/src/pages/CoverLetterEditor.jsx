import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Loader2 } from 'lucide-react';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import SectionCard from '../components/editor/SectionCard.jsx';
import SaveStatus from '../components/editor/SaveStatus.jsx';
import { TextArea } from '../components/editor/FieldRenderer.jsx';
import AiButton from '../components/ai/AiButton.jsx';
import { AiError, AiResult } from '../components/ai/AiResult.jsx';
import PagePreview from '../components/resume/PagePreview.jsx';
import CoverLetterDocument from '../components/resume/CoverLetterDocument.jsx';
import useDocument from '../hooks/useDocument.js';
import useAiAction from '../hooks/useAiAction.js';
import api, { getErrorMessage } from '../lib/api.js';
import { generateCoverLetter } from '../lib/aiApi.js';
import { downloadCoverLetterPdf } from '../lib/downloadPdf.js';
import { FileText, Mail, PenLine } from 'lucide-react';

const FIELDS = [
  'title', 'jobTitle', 'companyName', 'hiringManager', 'jobDescription', 'experienceNotes',
  'resumeId', 'tone', 'sender', 'date', 'body', 'closing',
];
const TONES = [
  ['professional', 'Professional'],
  ['enthusiastic', 'Enthusiastic'],
  ['concise', 'Concise'],
];
const selectClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200';

function Inner({ id }) {
  const navigate = useNavigate();
  const { doc, loadError, status, saveError, update, save, ensureSaved } = useDocument({
    path: `/cover-letters/${id}`,
    responseKey: 'coverLetter',
    fields: FIELDS,
  });

  const [resumes, setResumes] = useState([]);
  const [tab, setTab] = useState('edit');
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api
      .get('/resumes')
      .then((res) => !cancelled && setResumes(res.data.resumes))
      .catch(() => {}); // the resume picker is optional
    return () => {
      cancelled = true;
    };
  }, []);

  // The AI uses the values currently on screen, so nothing needs saving first.
  const ai = useAiAction(async () => {
    const { body } = await generateCoverLetter({
      jobTitle: doc.jobTitle.trim(),
      companyName: doc.companyName.trim(),
      hiringManager: doc.hiringManager.trim(),
      jobDescription: doc.jobDescription,
      experienceNotes: doc.experienceNotes,
      tone: doc.tone,
      resumeId: doc.resumeId || undefined,
    });
    return body;
  });

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
        <p className="text-slate-700">{loadError}</p>
        <Button to="/dashboard">Back to dashboard</Button>
      </div>
    );
  }
  if (!doc) return <Spinner fullPage />;

  const set = (field) => (e) => update((d) => ({ ...d, [field]: e.target.value }));
  const setSender = (field) => (e) =>
    update((d) => ({ ...d, sender: { ...d.sender, [field]: e.target.value } }));

  const canGenerate =
    doc.jobTitle.trim() && doc.companyName.trim() && (doc.experienceNotes.trim() || doc.resumeId);

  const goBack = async () => {
    if (status === 'unsaved' || status === 'error') {
      const ok = await save();
      if (!ok && !window.confirm('Your latest changes could not be saved. Leave anyway?')) return;
    }
    navigate('/dashboard');
  };

  const handleDownload = async () => {
    if (downloading) return;
    setDownloadError('');
    setDownloading(true);
    try {
      if (!(await ensureSaved())) {
        setDownloadError('Fix the save error first, then download again.');
        return;
      }
      await downloadCoverLetterPdf(id, doc.title);
    } catch (err) {
      setDownloadError(getErrorMessage(err));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-lg">
        <Container className="flex h-16 items-center gap-3">
          <button
            type="button"
            onClick={goBack}
            className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft size={16} /> <span className="hidden sm:inline">Dashboard</span>
          </button>
          <input
            aria-label="Cover letter title"
            value={doc.title}
            onChange={set('title')}
            maxLength={100}
            className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-base font-semibold text-slate-900 hover:border-slate-200 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
          />
          <SaveStatus status={status} />
          <Button onClick={handleDownload} disabled={downloading} aria-label="Download PDF">
            {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            <span className="hidden sm:inline">{downloading ? 'Preparing…' : 'Download PDF'}</span>
          </Button>
        </Container>
      </header>

      {status === 'error' && (
        <div role="alert" className="bg-red-50 px-4 py-2 text-center text-sm text-red-700">
          Could not save: {saveError}
        </div>
      )}
      {downloadError && (
        <div role="alert" className="bg-red-50 px-4 py-2 text-center text-sm text-red-700">
          Download failed: {downloadError}
        </div>
      )}

      <main>
        <Container className="py-6">
          <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-200/60 p-1 lg:hidden">
            {['edit', 'preview'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-lg py-2 text-sm font-semibold capitalize ${
                  tab === t ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className={`space-y-4 ${tab === 'edit' ? 'block' : 'hidden'} lg:block`}>
              <SectionCard icon={FileText} title="The job">
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField id="jobTitle" label="Job title" placeholder="Junior Full-Stack Developer"
                    value={doc.jobTitle} onChange={set('jobTitle')} maxLength={100} />
                  <FormField id="companyName" label="Company" value={doc.companyName}
                    onChange={set('companyName')} maxLength={100} />
                  <FormField id="hiringManager" label="Hiring manager (optional)" placeholder="Ms. Rao"
                    value={doc.hiringManager} onChange={set('hiringManager')} maxLength={80} />
                  <div>
                    <label htmlFor="tone" className="block text-sm font-medium text-slate-700">Tone</label>
                    <select id="tone" value={doc.tone} onChange={set('tone')} className={selectClass}>
                      {TONES.map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <TextArea id="jobDescription" label="Job description (paste it here)" rows={6}
                      maxLength={8000} value={doc.jobDescription} onChange={set('jobDescription')}
                      hint={`${doc.jobDescription.length}/8000 characters`} />
                  </div>
                </div>
              </SectionCard>

              <SectionCard icon={PenLine} title="Your experience and AI draft">
                <div className="space-y-3">
                  <div>
                    <label htmlFor="resumeId" className="block text-sm font-medium text-slate-700">
                      Draw facts from a resume (optional)
                    </label>
                    <select id="resumeId" value={doc.resumeId || ''}
                      onChange={(e) => update((d) => ({ ...d, resumeId: e.target.value || null }))}
                      className={selectClass}>
                      <option value="">None</option>
                      {resumes.map((r) => (
                        <option key={r._id} value={r._id}>{r.title}</option>
                      ))}
                    </select>
                  </div>
                  <TextArea id="experienceNotes" label="Your experience (rough notes are fine)" rows={5}
                    maxLength={3000} value={doc.experienceNotes} onChange={set('experienceNotes')}
                    placeholder="Internship building REST APIs, final-year project on resume parsing, hackathon winner…"
                    hint="The AI uses only what you write here or in the chosen resume." />

                  <AiButton loading={ai.loading} disabled={ai.loading || !canGenerate}
                    title={canGenerate ? '' : 'Fill in job title, company, and your notes or a resume'}
                    onClick={() => ai.start()}>
                    {doc.body.trim() ? 'Write a new draft with AI' : 'Write with AI'}
                  </AiButton>
                  <AiError message={ai.error} onDismiss={ai.clear} onRetry={ai.retry} />
                  {ai.result && (
                    <AiResult title="AI draft" applyLabel={doc.body.trim() ? 'Replace my letter' : 'Use this draft'}
                      onDiscard={ai.clear}
                      onApply={() => {
                        update((d) => ({ ...d, body: ai.result }));
                        ai.clear();
                      }}>
                      <p className="whitespace-pre-line leading-relaxed">{ai.result}</p>
                    </AiResult>
                  )}
                  <p className="text-xs text-slate-500">
                    The draft is a starting point. Read it, edit it, and make sure every claim is true.
                  </p>
                </div>
              </SectionCard>

              <SectionCard icon={Mail} title="The letter">
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField id="s-name" label="Your name" value={doc.sender.name}
                    onChange={setSender('name')} maxLength={80} />
                  <FormField id="s-email" label="Email" value={doc.sender.email}
                    onChange={setSender('email')} maxLength={120} />
                  <FormField id="s-phone" label="Phone" value={doc.sender.phone}
                    onChange={setSender('phone')} maxLength={30} />
                  <FormField id="s-location" label="Location" value={doc.sender.location}
                    onChange={setSender('location')} maxLength={100} />
                  <FormField id="date" label="Date" value={doc.date} onChange={set('date')} maxLength={40} />
                  <FormField id="closing" label="Sign-off" value={doc.closing}
                    onChange={set('closing')} maxLength={40} />
                  <div className="sm:col-span-2">
                    <TextArea id="body" label="Letter text (separate paragraphs with a blank line)" rows={16}
                      maxLength={6000} value={doc.body} onChange={set('body')}
                      hint={`${doc.body.length}/6000 characters. The greeting is added automatically.`} />
                  </div>
                </div>
              </SectionCard>
            </div>

            <div className={`${tab === 'preview' ? 'block' : 'hidden'} lg:block`}>
              <div className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
                <PagePreview>
                  <CoverLetterDocument letter={doc} />
                </PagePreview>
              </div>
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}

// key={id} resets all state if the URL changes to a different letter
export default function CoverLetterEditor() {
  const { id } = useParams();
  return <Inner key={id} id={id} />;
}