import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Check, Download, Loader2, Plus, Sparkles, Target, User } from 'lucide-react';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import SectionCard from '../components/editor/SectionCard.jsx';
import ListSection from '../components/editor/ListSection.jsx';
import TemplatePicker from '../components/editor/TemplatePicker.jsx';
import { TextArea } from '../components/editor/FieldRenderer.jsx';
import SummaryAi from '../components/ai/SummaryAi.jsx';
import SkillsAi from '../components/ai/SkillsAi.jsx';
import ReviewPanel from '../components/ai/ReviewPanel.jsx';
import PagePreview from '../components/resume/PagePreview.jsx';
import ResumeRenderer from '../templates/ResumeRenderer.jsx';
import api, { getErrorMessage } from '../lib/api.js';
import { downloadResumePdf } from '../lib/downloadPdf.js';
import {
  SECTION_KEYS,
  SECTION_META,
  newId,
  readList,
  writeList,
  moveInList,
  toPayload,
} from '../lib/resumeConfig.js';

function SaveStatus({ status }) {
  if (status === 'saving')
    return (
      <span className="flex items-center gap-1.5 text-xs text-slate-500">
        <Loader2 size={14} className="animate-spin" /> Saving…
      </span>
    );
  if (status === 'unsaved') return <span className="text-xs text-slate-500">Unsaved changes</span>;
  if (status === 'error')
    return (
      <span className="flex items-center gap-1.5 text-xs text-red-600">
        <AlertCircle size={14} /> Not saved
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 text-xs text-emerald-600">
      <Check size={14} /> Saved
    </span>
  );
}

function EditorInner({ id }) {
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [status, setStatus] = useState('saved'); // saved | unsaved | saving | error
  const [saveError, setSaveError] = useState('');
  const [version, setVersion] = useState(0);
  const [tab, setTab] = useState('edit'); // small screens show one pane at a time
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [targetRole, setTargetRole] = useState(''); // used by AI only; not saved
  const [skillsRev, setSkillsRev] = useState(0); // bump to restart the skills text boxes

  // The ref always holds the newest data, so the save function never sees stale state.
  const resumeRef = useRef(null);
  const versionRef = useRef(0);
  const inFlight = useRef(false);

  // ---- load ---------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    api
      .get(`/resumes/${id}`)
      .then((res) => {
        if (cancelled) return;
        resumeRef.current = res.data.resume;
        setResume(res.data.resume);
      })
      .catch((err) => !cancelled && setLoadError(getErrorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // ---- save ---------------------------------------------------------------
  const save = useCallback(async () => {
    if (inFlight.current || !resumeRef.current) return true;
    inFlight.current = true;
    const sentVersion = versionRef.current;
    setStatus('saving');
    try {
      await api.put(`/resumes/${id}`, toPayload(resumeRef.current));
      if (versionRef.current === sentVersion) {
        setStatus('saved');
      } else {
        // The user kept typing during the request: save again
        setStatus('unsaved');
        setVersion((v) => v + 1);
      }
      return true;
    } catch (err) {
      setSaveError(getErrorMessage(err));
      setStatus('error');
      return false;
    } finally {
      inFlight.current = false;
    }
  }, [id]);

  // Waits for any save in progress, then saves the latest edits.
  // Used before PDF download and before AI calls that read the saved resume.
  const ensureSaved = useCallback(async () => {
    while (inFlight.current) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return save();
  }, [save]);

  // Autosave: 1.2 s after the last change
  useEffect(() => {
    if (status !== 'unsaved') return undefined;
    const timer = setTimeout(save, 1200);
    return () => clearTimeout(timer);
  }, [status, version, save]);

  // Warn before closing the tab with unsaved work
  useEffect(() => {
    if (status === 'saved') return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [status]);

  // ---- every edit goes through update() -------------------------------------
  const update = useCallback((fn) => {
    const next = fn(resumeRef.current);
    resumeRef.current = next;
    setResume(next);
    versionRef.current += 1;
    setVersion(versionRef.current);
    setStatus('unsaved');
  }, []);

  const goBack = async () => {
    if (status === 'unsaved' || status === 'error') {
      const ok = await save();
      if (!ok && !window.confirm('Your latest changes could not be saved. Leave anyway?')) return;
    }
    navigate('/dashboard');
  };

  // The server renders the PDF from the saved copy, so save first
  const handleDownload = async () => {
    if (downloading) return;
    setDownloadError('');
    setDownloading(true);
    try {
      const saved = await ensureSaved();
      if (!saved) {
        setDownloadError('Fix the save error first, then download again.');
        return;
      }
      await downloadResumePdf(id, resumeRef.current.title);
    } catch (err) {
      setDownloadError(getErrorMessage(err));
    } finally {
      setDownloading(false);
    }
  };
    // The ATS check reads the saved copy, so save first
  const goToAts = async () => {
    const ok = await ensureSaved();
    if (ok || window.confirm('Your latest changes could not be saved, so the check will use the older saved version. Continue?')) {
      navigate(`/resumes/${id}/ats`);
    }
  };

  // ---- mutators -------------------------------------------------------------
  const setPersonal = (field, value) =>
    update((r) => ({ ...r, personal: { ...r.personal, [field]: value } }));

  const changeTemplate = (templateId) => update((r) => ({ ...r, templateId }));

  const addItem = (key) =>
    update((r) => writeList(r, key, [...readList(r, key), { _id: newId(), ...SECTION_META[key].newItem() }]));

  const changeItem = (key, itemId, field, value) =>
    update((r) =>
      writeList(
        r,
        key,
        readList(r, key).map((it) => (it._id === itemId ? { ...it, [field]: value } : it))
      )
    );

  const removeItem = (key, itemId) =>
    update((r) =>
      writeList(
        r,
        key,
        readList(r, key).filter((it) => it._id !== itemId)
      )
    );

  const moveItem = (key, itemId, dir) =>
    update((r) => {
      const list = readList(r, key);
      return writeList(r, key, moveInList(list, list.findIndex((it) => it._id === itemId), dir));
    });

  const moveSection = (key, dir) =>
    update((r) => ({ ...r, sectionOrder: moveInList(r.sectionOrder, r.sectionOrder.indexOf(key), dir) }));

  const addSection = (key) => update((r) => ({ ...r, sectionOrder: [...r.sectionOrder, key] }));
  const removeSection = (key) =>
    update((r) => ({ ...r, sectionOrder: r.sectionOrder.filter((k) => k !== key) }));

  // Adds AI-suggested skill groups. Merges into a group with the same name,
  // skips duplicates, and stays within the server's limits (20 groups, 40 skills each).
  const addSkillGroups = (groups) => {
    update((r) => {
      const skills = r.skills.map((g) => ({ ...g, items: [...g.items] }));
      groups.forEach(({ category, items }) => {
        let target = skills.find((g) => g.category.trim().toLowerCase() === category.trim().toLowerCase());
        if (!target) {
          if (skills.length >= 20) return;
          target = { _id: newId(), category, items: [] };
          skills.push(target);
        }
        const have = new Set(target.items.map((i) => i.trim().toLowerCase()));
        items.forEach((item) => {
          if (target.items.length < 40 && !have.has(item.toLowerCase())) {
            target.items.push(item);
            have.add(item.toLowerCase());
          }
        });
      });
      return { ...r, skills };
    });
    setSkillsRev((v) => v + 1);
  };

  // ---- render ---------------------------------------------------------------
  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
        <p className="text-slate-700">{loadError}</p>
        <Button to="/dashboard">Back to dashboard</Button>
      </div>
    );
  }
  if (!resume) return <Spinner fullPage />;

  const order = resume.sectionOrder;
  const hiddenSections = SECTION_KEYS.filter((k) => !order.includes(k));

  const listProps = (key) => ({
    sectionKey: key,
    items: readList(resume, key),
    onAdd: () => addItem(key),
    onChange: (itemId, field, value) => changeItem(key, itemId, field, value),
    onMove: (itemId, dir) => moveItem(key, itemId, dir),
    onRemove: (itemId) => removeItem(key, itemId),
  });

  const renderSectionBody = (key, meta) => {
    if (meta.kind === 'text') {
      return (
        <div className="space-y-3">
          <TextArea
            id="summary"
            label="Summary"
            rows={5}
            hint={`${resume.summary.length}/1500 characters`}
            placeholder="Two or three sentences about who you are and what you bring."
            value={resume.summary}
            maxLength={1500}
            onChange={(e) => update((r) => ({ ...r, summary: e.target.value }))}
          />
          <SummaryAi
            resumeId={id}
            summary={resume.summary}
            targetRole={targetRole}
            ensureSaved={ensureSaved}
            onApply={(text) => update((r) => ({ ...r, summary: text.slice(0, 1500) }))}
          />
        </div>
      );
    }
    if (key === 'skills') {
      return (
        <div className="space-y-3">
          <ListSection key={`skills-${skillsRev}`} {...listProps(key)} />
          <SkillsAi
            resumeId={id}
            targetRole={targetRole}
            ensureSaved={ensureSaved}
            onAdd={addSkillGroups}
          />
        </div>
      );
    }
    return <ListSection {...listProps(key)} targetRole={targetRole} />;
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
            aria-label="Resume title"
            value={resume.title}
            onChange={(e) => update((r) => ({ ...r, title: e.target.value }))}
            maxLength={100}
            className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-base font-semibold text-slate-900 hover:border-slate-200 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
          />

          <SaveStatus status={status} />

          {/* On phones the autosave is enough, so this button is hidden to save space */}
          <span className="hidden sm:block">
            <Button variant="secondary" onClick={save} disabled={status === 'saving'}>
              Save now
            </Button>
          </span>
          <span className="hidden sm:block">
            <Button variant="secondary" onClick={goToAts}>
              <Target size={16} /> ATS check
            </Button>
          </span>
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
          {/* Edit / Preview switch for screens below lg */}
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
            {/* ---------- editor column ---------- */}
            <div className={`space-y-4 ${tab === 'edit' ? 'block' : 'hidden'} lg:block`}>
              <SectionCard icon={Sparkles} title="AI assistant">
                <div className="space-y-3">
                  <FormField
                    id="targetRole"
                    label="Target role (optional)"
                    placeholder="Junior Full-Stack Developer"
                    maxLength={100}
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    hint="Helps the AI tailor its suggestions. Not saved."
                  />
                  <ReviewPanel resumeId={id} targetRole={targetRole} ensureSaved={ensureSaved} />
                  <p className="text-xs text-slate-500">
                    AI buttons appear inside each section. They send only the text they need to Google&apos;s
                    Gemini API, so avoid sensitive details. Always read suggestions before using them, because
                    AI can make mistakes.
                  </p>
                </div>
              </SectionCard>

              <SectionCard icon={User} title="Personal details">
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField
                    id="fullName"
                    label="Full name"
                    value={resume.personal.fullName}
                    onChange={(e) => setPersonal('fullName', e.target.value)}
                  />
                  <FormField
                    id="headline"
                    label="Headline"
                    placeholder="Full-Stack Developer"
                    value={resume.personal.headline}
                    onChange={(e) => setPersonal('headline', e.target.value)}
                  />
                  <FormField
                    id="email"
                    type="email"
                    label="Email"
                    value={resume.personal.email}
                    onChange={(e) => setPersonal('email', e.target.value)}
                  />
                  <FormField
                    id="phone"
                    label="Phone"
                    value={resume.personal.phone}
                    onChange={(e) => setPersonal('phone', e.target.value)}
                  />
                  <div className="sm:col-span-2">
                    <FormField
                      id="location"
                      label="Location"
                      placeholder="Kolkata, IN"
                      value={resume.personal.location}
                      onChange={(e) => setPersonal('location', e.target.value)}
                    />
                  </div>
                </div>
                <p className="mb-2 mt-5 text-sm font-medium text-slate-700">Social and portfolio links</p>
                <ListSection {...listProps('links')} />
              </SectionCard>

              {order.map((key, index) => {
                const meta = SECTION_META[key];
                return (
                  <SectionCard
                    key={key}
                    icon={meta.icon}
                    title={meta.label}
                    canUp={index > 0}
                    canDown={index < order.length - 1}
                    onUp={() => moveSection(key, -1)}
                    onDown={() => moveSection(key, 1)}
                    onRemove={() => removeSection(key)}
                  >
                    {renderSectionBody(key, meta)}
                  </SectionCard>
                );
              })}

              {hiddenSections.length > 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 p-4">
                  <p className="text-sm font-medium text-slate-700">Add a section</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {hiddenSections.map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => addSection(key)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:text-violet-700 hover:ring-violet-300"
                      >
                        <Plus size={14} /> {SECTION_META[key].label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ---------- preview column ---------- */}
            <div className={`${tab === 'preview' ? 'block' : 'hidden'} lg:block`}>
              <div className="space-y-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-700">Template</p>
                  <TemplatePicker value={resume.templateId} onChange={changeTemplate} />
                </div>
                <PagePreview>
                  <ResumeRenderer resume={resume} />
                </PagePreview>
              </div>
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}

// key={id} resets all editor state if the URL changes to a different resume
export default function Editor() {
  const { id } = useParams();
  return <EditorInner key={id} id={id} />;
}