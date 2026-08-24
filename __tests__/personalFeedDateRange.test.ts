import {
  buildCalendarDays,
  formatRangeSummary,
  getInitialDateRange,
  matchesDateRange,
} from '../src/features/personal-feed/model/dateRange';

describe('개인 피드 날짜 범위 규칙', () => {
  it('최근 7일 조회의 시작일과 종료일을 날짜 키로 만든다', () => {
    expect(getInitialDateRange(new Date('2026-08-24T12:00:00'))).toEqual({
      start: '2026-08-18',
      end: '2026-08-24',
    });
  });

  it('게시물 날짜가 선택한 기간에 포함되는지 판별한다', () => {
    expect(
      matchesDateRange('2026-08-24T23:59:59+09:00', '2026-08-18', '2026-08-24'),
    ).toBe(true);
    expect(
      matchesDateRange('2026-08-25T00:00:00+09:00', '2026-08-18', '2026-08-24'),
    ).toBe(false);
  });

  it('달력 앞 빈 칸을 포함해 주 단위 격자를 만든다', () => {
    const august2026 = buildCalendarDays(2026, 8);

    expect(august2026).toHaveLength(42);
    expect(august2026.slice(0, 6)).toEqual(['', '', '', '', '', '']);
    expect(august2026[6]).toBe('1');
    expect(august2026.at(-1)).toBe('');
  });

  it('같은 달과 다른 달의 날짜 범위를 한국어로 요약한다', () => {
    expect(formatRangeSummary('2026-08-12', '2026-08-12')).toBe('8월 12일');
    expect(formatRangeSummary('2026-08-12', '2026-08-24')).toBe(
      '8월 12일 - 8월 24일',
    );
    expect(formatRangeSummary('2026-07-30', '2026-08-02')).toBe(
      '2026.7.30 - 2026.8.2',
    );
  });
});
