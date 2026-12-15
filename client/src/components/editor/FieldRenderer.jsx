import { useState } from 'react';
import FormField from '../ui/FormField.jsx';

const areaClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200';

export function TextArea({ id, label, hint, rows = 4, ...rest }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <textarea id={id} rows={rows} className={areaClass} {...rest} />
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

// Edits an array of strings as plain text. It keeps the raw text in local state;
// if we rebuilt the text from the array on every keystroke, typing a trailing
// comma or newline would be impossible. The server removes empty entries.
function ListInput({ id, label, value, onChange, separator, placeholder }) {
  const [text, setText] = useState(() => (value || []).join(separator === 'line' ? '\n' : ', '));

  const handleChange = (e) => {
    const next = e.target.value;
    setText(next);
    onChange(separator === 'line' ? next.split('\n') : next.split(',').map((s) => s.trim()));
  };

  return (
    <TextArea
      id={id}
      label={label}
      rows={separator === 'line' ? 4 : 2}
      placeholder={placeholder}
      value={text}
      onChange={handleChange}
    />
  );
}

// Renders one field of one item, based on the field's `type` in resumeConfig.
export function Field({ field, id, value, onChange }) {
  const span = field.wide ? 'sm:col-span-2' : '';

  if (field.type === 'checkbox') {
    return (
      <label className={`flex items-center gap-2 text-sm text-slate-700 ${span}`}>
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
        />
        {field.label}
      </label>
    );
  }

  if (field.type === 'lines' || field.type === 'tags') {
    return (
      <div className={span}>
        <ListInput
          id={id}
          label={field.label}
          value={value}
          onChange={onChange}
          separator={field.type === 'lines' ? 'line' : 'comma'}
          placeholder={field.placeholder}
        />
      </div>
    );
  }

  if (field.type === 'textarea') {
    return (
      <div className={span}>
        <TextArea
          id={id}
          label={field.label}
          rows={3}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    );
  }

  return (
    <div className={span}>
      <FormField
        id={id}
        label={field.label}
        placeholder={field.placeholder}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}