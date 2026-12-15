
export default function cleanStrings(value) {
  if (Array.isArray(value)) {
    if (value.every((v) => typeof v === 'string')) {
      return value.map((v) => v.trim()).filter(Boolean);
    }
    return value.map(cleanStrings);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, cleanStrings(v)]));
  }
  return value;
}