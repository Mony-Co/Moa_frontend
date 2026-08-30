import {normalizeTags, parseTags} from '../src/features/recording/model/tags';
import {
  buildCalendarDays,
  getRecentDates,
  toDateKey,
} from '../src/features/statistics/model/calendar';
import {
  getEmotionBarLayout,
  getEmotionFlowY,
  getEmotionScore,
} from '../src/features/statistics/model/emotionFlow';

describe('프론트엔드 기능 모델', () => {
  it('태그를 정규화하고 최대 여덟 개로 제한한다', () => {
    expect(parseTags('#하루, 감정  #기록')).toEqual(['하루', '감정', '기록']);
    expect(
      normalizeTags(['#하루', '하루', '감정', '기록', 'a', 'b', 'c', 'd', 'e']),
    ).toEqual(['하루', '감정', '기록', 'a', 'b', 'c', 'd', 'e']);
  });

  it('통계의 최근 7일과 월간 달력 격자를 계산한다', () => {
    const dates = getRecentDates(new Date('2026-08-24T12:00:00'));

    expect(dates).toHaveLength(7);
    expect(toDateKey(dates[0])).toBe('2026-08-18');
    expect(toDateKey(dates[6])).toBe('2026-08-24');
    expect(buildCalendarDays(2026, 8)).toHaveLength(42);
  });

  it('감정 점수를 0점부터 시작하는 막대 높이로 계산한다', () => {
    expect(getEmotionScore('joy')).toBe(5);
    expect(getEmotionScore('calm')).toBe(4);
    expect(getEmotionScore('tired')).toBe(2.5);
    expect(getEmotionFlowY('joy')).toBeLessThan(getEmotionFlowY('tired'));
    expect(getEmotionBarLayout('joy')).toEqual({top: 20, height: 110});
    expect(getEmotionBarLayout('tired')).toEqual({top: 75, height: 55});
  });

});
