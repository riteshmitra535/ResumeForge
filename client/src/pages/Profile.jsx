import { useState } from 'react';
import AppHeader from '../components/layout/AppHeader.jsx';
import Container from '../components/ui/Container.jsx';
import FormField from '../components/ui/FormField.jsx';
import Button from '../components/ui/Button.jsx';
import useAuth from '../hooks/useAuth.js';
import api, { getErrorMessage, TOKEN_KEY } from '../lib/api.js';

function Alert({ type, children }) {
  if (!children) return null;
  const styles = type === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700';
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`rounded-xl px-3.5 py-2.5 text-sm ${styles}`}>
      {children}
    </div>
  );
}

function ProfileForm() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name,
    headline: user.headline || '',
    phone: user.phone || '',
    location: user.location || '',
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', form);
      updateUser(data.user);
      setStatus({ type: 'success', message: 'Profile saved.' });
    } catch (err) {
      setStatus({ type: 'error', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-100">
      <h2 className="text-lg font-semibold text-slate-900">Profile details</h2>
      <Alert type={status.type}>{status.message}</Alert>
      <FormField id="p-email" label="Email" value={user.email} disabled readOnly hint="Email can't be changed yet." />
      <FormField id="p-name" name="name" label="Full name" value={form.name} onChange={handleChange} />
      <FormField
        id="p-headline"
        name="headline"
        label="Headline"
        placeholder="Full-Stack Developer"
        value={form.headline}
        onChange={handleChange}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="p-phone" name="phone" label="Phone" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} />
        <FormField id="p-location" name="location" label="Location" placeholder="Kolkata, IN" value={form.location} onChange={handleChange} />
      </div>
      <Button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </form>
  );
}

function PasswordForm() {
  const empty = { currentPassword: '', newPassword: '' };
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    setSaving(true);
    try {
      const { data } = await api.put('/users/password', form);
            if (data.token) localStorage.setItem(TOKEN_KEY, data.token); // old tokens are now invalid
      setStatus({ type: 'success', message: data.message });
      setForm(empty);
    } catch (err) {
      setStatus({ type: 'error', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-100">
      <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
      <Alert type={status.type}>{status.message}</Alert>
      <FormField
        id="current"
        name="currentPassword"
        type="password"
        label="Current password"
        autoComplete="current-password"
        value={form.currentPassword}
        onChange={handleChange}
      />
      <FormField
        id="new"
        name="newPassword"
        type="password"
        label="New password"
        autoComplete="new-password"
        hint="8+ characters with a letter and a number."
        value={form.newPassword}
        onChange={handleChange}
      />
      <Button type="submit" variant="secondary" disabled={saving}>
        {saving ? 'Updating…' : 'Update password'}
      </Button>
    </form>
  );
}

export default function Profile() {
  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />
      <main>
        <Container className="max-w-2xl space-y-6 py-10">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Your profile</h1>
          <ProfileForm />
          <PasswordForm />
        </Container>
      </main>
    </div>
  );
}