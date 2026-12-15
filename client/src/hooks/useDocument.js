import { useCallback, useEffect, useRef, useState } from 'react';
import api, { getErrorMessage } from '../lib/api.js';

// Generic load + autosave for one document (used by the cover letter editor).
// path: "/cover-letters/<id>"   responseKey: the key holding the document in the reply
// fields: which fields to send when saving (keep this array outside the component)
export default function useDocument({ path, responseKey, fields }) {
  const [doc, setDoc] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [status, setStatus] = useState('saved'); // saved | unsaved | saving | error
  const [saveError, setSaveError] = useState('');
  const [version, setVersion] = useState(0);

  const docRef = useRef(null);
  const versionRef = useRef(0);
  const inFlight = useRef(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get(path)
      .then((res) => {
        if (cancelled) return;
        docRef.current = res.data[responseKey];
        setDoc(res.data[responseKey]);
      })
      .catch((err) => !cancelled && setLoadError(getErrorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [path, responseKey]);

  const save = useCallback(async () => {
    if (inFlight.current || !docRef.current) return true;
    inFlight.current = true;
    const sentVersion = versionRef.current;
    setStatus('saving');
    try {
      const payload = Object.fromEntries(fields.map((f) => [f, docRef.current[f]]));
      payload.title = (payload.title || '').trim() || 'Untitled';
      await api.put(path, payload);
      if (versionRef.current === sentVersion) {
        setStatus('saved');
      } else {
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
  }, [path, fields]);

  // Waits for any save in progress, then saves the latest edits
  const ensureSaved = useCallback(async () => {
    while (inFlight.current) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return save();
  }, [save]);

  useEffect(() => {
    if (status !== 'unsaved') return undefined;
    const timer = setTimeout(save, 1200);
    return () => clearTimeout(timer);
  }, [status, version, save]);

  useEffect(() => {
    if (status === 'saved') return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [status]);

  const update = useCallback((fn) => {
    const next = fn(docRef.current);
    docRef.current = next;
    setDoc(next);
    versionRef.current += 1;
    setVersion(versionRef.current);
    setStatus('unsaved');
  }, []);

  return { doc, loadError, status, saveError, update, save, ensureSaved };
}