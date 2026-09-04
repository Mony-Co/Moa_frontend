import {AppTab, ThemeMode} from '../../../types';

export function resolveThemeEntryTab(
  theme: ThemeMode,
  hasFriendGroup: boolean,
): AppTab {
  return theme === 'friends' && !hasFriendGroup ? 'group' : 'feed';
}

export function isTabAvailable(
  theme: ThemeMode,
  hasFriendGroup: boolean,
  tab: AppTab,
): boolean {
  if (theme === 'personal') {
    return tab !== 'group';
  }

  if (tab === 'stats') {
    return false;
  }

  return hasFriendGroup || tab !== 'write';
}
