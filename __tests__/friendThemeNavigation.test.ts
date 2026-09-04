import {
  isTabAvailable,
  resolveThemeEntryTab,
} from '../src/features/app-shell/model/tabAvailability';

describe('그룹 미가입 친구 테마 탭 규칙', () => {
  it('친구 테마 진입 시 그룹 관리 탭을 연다', () => {
    expect(resolveThemeEntryTab('friends', false)).toBe('group');
  });

  it('친구 그룹이 없을 때 기록 작성 탭을 허용하지 않는다', () => {
    expect(isTabAvailable('friends', false, 'write')).toBe(false);
    expect(isTabAvailable('friends', false, 'feed')).toBe(true);
    expect(isTabAvailable('friends', false, 'group')).toBe(true);
  });
});
