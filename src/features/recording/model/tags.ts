export const MAX_TAG_COUNT = 8;

export function normalizeTags(tags: string[]) {
  return Array.from(new Set(tags.map(tag => tag.replace(/^#/, '').trim())))
    .filter(Boolean)
    .slice(0, MAX_TAG_COUNT);
}

export function parseTags(value: string) {
  return value
    .split(/[\s,]+/)
    .map(tag => tag.replace(/^#/, '').trim())
    .filter(Boolean);
}
