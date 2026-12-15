import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import IconButton from '../ui/IconButton.jsx';
import BulletsAi from '../ai/BulletsAi.jsx';
import { Field } from './FieldRenderer.jsx';
import { SECTION_META } from '../../lib/resumeConfig.js';

// Which sections get AI bullet tools
const AI_KIND = { experience: 'experience', projects: 'project' };

// Generic editor for any list-type section (jobs, schools, skills, links...).
export default function ListSection({
  sectionKey,
  items,
  onAdd,
  onChange,
  onMove,
  onRemove,
  targetRole = '',
}) {
  const meta = SECTION_META[sectionKey];
  const name = meta.itemName;
  const cap = name.charAt(0).toUpperCase() + name.slice(1);
  const aiKind = AI_KIND[sectionKey];

  // Text boxes that edit lists (bullets, tags) keep their own raw text while you
  // type. After AI replaces the value, we change the field's key so it restarts
  // from the new value.
  const [revs, setRevs] = useState({});
  const applyBullets = (itemId, bullets) => {
    onChange(itemId, 'bullets', bullets);
    setRevs((r) => ({ ...r, [itemId]: (r[itemId] ?? 0) + 1 }));
  };

  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-slate-500">No {name}s added yet.</p>}

      {items.map((item, index) => (
        <div key={item._id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-slate-800">
              {meta.itemTitle(item) || `${cap} ${index + 1}`}
            </p>
            <div className="flex shrink-0 items-center gap-0.5">
              <IconButton label="Move up" disabled={index === 0} onClick={() => onMove(item._id, -1)}>
                <ArrowUp size={15} />
              </IconButton>
              <IconButton
                label="Move down"
                disabled={index === items.length - 1}
                onClick={() => onMove(item._id, 1)}
              >
                <ArrowDown size={15} />
              </IconButton>
              <IconButton label={`Delete ${name}`} danger onClick={() => onRemove(item._id)}>
                <Trash2 size={15} />
              </IconButton>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {meta.fields.map((field) => (
              <Field
                key={`${field.name}:${revs[item._id] ?? 0}`}
                field={field}
                id={`${item._id}-${field.name}`}
                value={item[field.name]}
                onChange={(value) => onChange(item._id, field.name, value)}
              />
            ))}
          </div>

          {aiKind && (
            <BulletsAi
              kind={aiKind}
              item={item}
              targetRole={targetRole}
              onApply={(bullets) => applyBullets(item._id, bullets)}
            />
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50"
      >
        <Plus size={16} /> Add {name}
      </button>
    </div>
  );
}