export type PresetPeriod = 'today' | 'week' | 'month';
export type PeriodType = PresetPeriod | 'custom';

export interface DateRange {
  start: string;
  end: string;
}

export const periodLabels: Record<PresetPeriod, string> = {
  today: '오늘',
  week: '최근 7일',
  month: '이번 달',
};

export function buildCalendarDays(year: number, month: number) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();
  const cells = Array.from({length: firstWeekday + lastDate}, (_, index) =>
    index < firstWeekday ? '' : String(index - firstWeekday + 1),
  );

  while (cells.length % 7 !== 0) {
    cells.push('');
  }

  return cells;
}

export function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(
    2,
    '0',
  )}`;
}

export function getInitialDateRange(now = new Date()): DateRange {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(end);
  start.setDate(end.getDate() - 6);

  return {
    start: toDateKey(
      start.getFullYear(),
      start.getMonth() + 1,
      start.getDate(),
    ),
    end: toDateKey(end.getFullYear(), end.getMonth() + 1, end.getDate()),
  };
}

export function formatRangeSummary(start: string, end: string) {
  const [startYear, startMonth, startDay] = start.split('-').map(Number);
  const [endYear, endMonth, endDay] = end.split('-').map(Number);

  if (start === end) {
    return `${startMonth}월 ${startDay}일`;
  }
  if (startYear === endYear && startMonth === endMonth) {
    return `${startMonth}월 ${startDay}일 - ${endMonth}월 ${endDay}일`;
  }
  return `${startYear}.${startMonth}.${startDay} - ${endYear}.${endMonth}.${endDay}`;
}

export function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return {year, month, day};
}

export function matchesDateRange(
  createdAt: string,
  start: string,
  end: string,
) {
  const createdDate = createdAt.slice(0, 10);
  return createdDate >= start && createdDate <= end;
}
