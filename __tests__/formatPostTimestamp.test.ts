import {formatPostTimestamp} from '../src/features/feed/model/formatPostTimestamp';

describe('formatPostTimestamp', () => {
  it.each([
    [0, 5, '오전 12:05'],
    [9, 42, '오전 9:42'],
    [12, 0, '오후 12:00'],
    [21, 42, '오후 9:42'],
  ])('개인 기록의 %i시 %i분을 %s로 표시한다', (hour, minute, expected) => {
    const createdAt = new Date(2026, 7, 19, hour, minute).toISOString();

    expect(formatPostTimestamp(createdAt, 'personal')).toBe(expected);
  });

  it('친구 글에는 날짜와 시각을 함께 표시한다', () => {
    const createdAt = new Date(2026, 7, 19, 21, 42).toISOString();

    expect(formatPostTimestamp(createdAt, 'friends')).toBe(
      '8월 19일 · 오후 9:42',
    );
  });
});
