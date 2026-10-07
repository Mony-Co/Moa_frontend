import {ThemeMode} from '../../../types';

export function formatPostTimestamp(createdAt: string, theme: ThemeMode): string {
  const date = new Date(createdAt);
  const hour = date.getHours();
  const time = `${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}:${String(
    date.getMinutes(),
  ).padStart(2, '0')}`;

  if (theme === 'personal') {
    return time;
  }

  return `${date.getMonth() + 1}월 ${date.getDate()}일 · ${time}`;
}
