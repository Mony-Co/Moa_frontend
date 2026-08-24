export const MAX_TAG_COUNT = 8;

export const recommendedTags = [
  '해피',
  '일상',
  '친구',
  '퇴근',
  '맛집',
  '운동',
  '여행',
  '힐링',
] as const;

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
