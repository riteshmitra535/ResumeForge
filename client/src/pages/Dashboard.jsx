import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Download, FileText, Mail, Pencil, Plus, Target, Trash2 } from 'lucide-react';
import AppHeader from '../components/layout/AppHeader.jsx';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import useAuth from '../hooks/useAuth.js';
import api, { getErrorMessage } from '../lib/api.js';
import { downloadCoverLetterPdf, downloadResumePdf } from '../lib/downloadPdf.js';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function DocCard({ type, title, subtitle, updatedAt, editTo, disabled, downloading, onDownload, onDuplicate, onDelete, onAts }) {
  const isLetter = type === 'letter';
  const Icon = isLetter ? Mail : FileText;
  return (
    <div className="flex flex-col rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-100">
      <div className="flex items-center justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Icon size={22} />
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${isLetter ? 'bg-emerald-50 text-emerald-700' : 'bg-violet-50 text-violet-700'}`}>
          {isLetter ? 'Cover letter' : 'Resume'}
        </span>
      </div>
      <h3 className="mt-4 truncate font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 truncate text-xs text-slate-500">
        {subtitle ? `${subtitle} · ` : ''}Edited {formatDate(updatedAt)}
      </p>
      <div className="mt-5 flex items-center gap-1.5">
        <Button to={editTo} className="flex-1">
          <Pencil size={14} /> Edit
        </Button>
        {onAts && (
          <IconButton label="ATS check" onClick={onAts}>
            <Target size={16} />
          </IconButton>
        )}
        <IconButton label={downloading ? 'Preparing PDF…' : 'Download PDF'} disabled={disabled} onClick={onDownload}>
          <Download size={16} className={downloading ? 'animate-pulse' : ''} />
        </IconButton>
        <IconButton label="Duplicate" disabled={disabled} onClick={onDuplicate}>
          <Copy size={16} />
        </IconButton>
        <IconButton label="Delete" danger disabled={disabled} onClick={onDelete}>
          <Trash2 size={16} />
        </IconButton>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [resumes, setResumes] = useState(null); // null = still loading
  const [letters, setLetters] = useState(null);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(''); // '' | 'resume' | 'letter'
  const [busyId, setBusyId] = useState('');
  const [downloadingId, setDownloadingId] = useState('');

  useEffect(() => {
    let cancelled = false;
    api
      .get('/resumes')
      .then((res) => !cancelled && setResumes(res.data.resumes))
      .catch((err) => !cancelled && setError(getErrorMessage(err)));
    api
      .get('/cover-letters')
      .then((res) => !cancelled && setLetters(res.data.coverLetters))
      .catch((err) => !cancelled && (setLetters([]), setError(getErrorMessage(err))));
    return () => {
      cancelled = true;
    };
  }, []);

  const create = async (kind) => {
    setError('');
    setCreating(kind);
    try {
      if (kind === 'resume') {
        const { data } = await api.post('/resumes', {});
        navigate(`/resumes/${data.resume._id}`);
      } else {
        const { data } = await api.post('/cover-letters', {});
        navigate(`/cover-letters/${data.coverLetter._id}`);
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setCreating('');
    }
  };

  // One helper for duplicate / delete / download on either kind of document
  const act = async (id, fn) => {
    setError('');
    setBusyId(id);
    try {
      await fn();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  };

  const duplicate = (kind, id) =>
    act(id, async () => {
      if (kind === 'resume') {
        const { data } = await api.post(`/resumes/${id}/duplicate`);
        setResumes((list) => [data.resume, ...list]);
      } else {
        const { data } = await api.post(`/cover-letters/${id}/duplicate`);
        setLetters((list) => [data.coverLetter, ...list]);
      }
    });

  const remove = (kind, doc) => {
    if (!window.confirm(`Delete "${doc.title}"? This cannot be undone.`)) return;
    act(doc._id, async () => {
      if (kind === 'resume') {
        await api.delete(`/resumes/${doc._id}`);
        setResumes((list) => list.filter((r) => r._id !== doc._id));
      } else {
        await api.delete(`/cover-letters/${doc._id}`);
        setLetters((list) => list.filter((l) => l._id !== doc._id));
      }
    });
  };

  const download = async (kind, doc) => {
    if (downloadingId) return; // one PDF at a time from this page
    setError('');
    setDownloadingId(doc._id);
    try {
      await (kind === 'resume' ? downloadResumePdf : downloadCoverLetterPdf)(doc._id, doc.title);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDownloadingId('');
    }
  };

  const loading = (resumes === null || letters === null) && !error;
  const empty = resumes && letters && resumes.length === 0 && letters.length === 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />
      <main>
        <Container className="py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Welcome, {user.name.split(' ')[0]} 👋
              </h1>
              <p className="mt-2 text-slate-600">Create, edit and manage your career documents.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => create('letter')} disabled={Boolean(creating)}>
                <Mail size={16} /> {creating === 'letter' ? 'Creating…' : 'New cover letter'}
              </Button>
              <Button onClick={() => create('resume')} disabled={Boolean(creating)}>
                <Plus size={16} /> {creating === 'resume' ? 'Creating…' : 'New resume'}
              </Button>
            </div>
          </div>

          {error && (
            <div role="alert" className="mt-6 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading && (
            <div className="mt-10 flex justify-center">
              <Spinner />
            </div>
          )}

          {empty && (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-semibold text-slate-900">Nothing here yet</p>
              <p className="mt-1 text-sm text-slate-600">Create your first resume. It takes a couple of minutes.</p>
              <Button onClick={() => create('resume')} disabled={Boolean(creating)} className="mt-5">
                <Plus size={16} /> New resume
              </Button>
            </div>
          )}

          {resumes && resumes.length > 0 && (
            <>
              <h2 className="mt-10 text-lg font-semibold text-slate-900">Resumes</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {resumes.map((r) => (
                  <DocCard
                    key={r._id}
                    type="resume"
                    title={r.title}
                    subtitle={r.personal?.headline}
                    updatedAt={r.updatedAt}
                    editTo={`/resumes/${r._id}`}
                    disabled={busyId === r._id || Boolean(downloadingId)}
                    downloading={downloadingId === r._id}
                    onAts={() => navigate(`/resumes/${r._id}/ats`)}
                    onDownload={() => download('resume', r)}
                    onDuplicate={() => duplicate('resume', r._id)}
                    onDelete={() => remove('resume', r)}
                  />
                ))}
              </div>
            </>
          )}

          {letters && letters.length > 0 && (
            <>
              <h2 className="mt-10 text-lg font-semibold text-slate-900">Cover letters</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {letters.map((l) => (
                  <DocCard
                    key={l._id}
                    type="letter"
                    title={l.title}
                    subtitle={[l.jobTitle, l.companyName].filter(Boolean).join(' at ')}
                    updatedAt={l.updatedAt}
                    editTo={`/cover-letters/${l._id}`}
                    disabled={busyId === l._id || Boolean(downloadingId)}
                    downloading={downloadingId === l._id}
                    onDownload={() => download('letter', l)}
                    onDuplicate={() => duplicate('letter', l._id)}
                    onDelete={() => remove('letter', l)}
                  />
                ))}
              </div>
            </>
          )}

          <p className="mt-10 text-sm text-slate-500">
            PDF downloads use your latest saved version. The target icon on a resume runs the ATS check.
          </p>
        </Container>
      </main>
    </div>
  );
}