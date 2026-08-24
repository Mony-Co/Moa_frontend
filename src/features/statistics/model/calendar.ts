export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getRecentDates(today: Date) {
  return Array.from({length: 7}, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });
}

export function buildCalendarDays(year: number, month: number) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();
  const days = Array.from({length: firstWeekday + lastDate}, (_, index) =>
    index < firstWeekday ? '' : String(index - firstWeekday + 1),
  );
  while (days.length % 7 !== 0) {
    days.push('');
  }
  return days;
}

export function formatShortDate(date: Date) {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}
