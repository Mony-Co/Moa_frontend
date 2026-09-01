import {useState} from 'react';
import {BarChart3, BookHeart, Plus, UsersRound} from 'lucide-react-native';
import {useApp} from '../../../state/AppContext';
import {AppTab, ThemeMode} from '../../../types';

export function useMainScreen() {
  const app = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileEditing, setProfileEditing] = useState(false);
  const [friendCalendarOpen, setFriendCalendarOpen] = useState(false);
  const [personalCalendarOpen, setPersonalCalendarOpen] = useState(false);
  const [nickname, setNickname] = useState(app.user?.nickname ?? '은정');
  const isPersonal = app.currentTheme === 'personal';
  const tabs: Array<{id: AppTab; label: string; icon: typeof BookHeart}> = [
    {id: 'feed', label: '피드', icon: BookHeart},
    {id: 'write', label: '기록 작성', icon: Plus},
    isPersonal
      ? {id: 'stats', label: '통계', icon: BarChart3}
      : {id: 'group', label: '그룹 관리', icon: UsersRound},
  ];

  const switchTheme = (theme: ThemeMode) => {
    app.changeTheme(theme);
    setMenuOpen(false);
  };

  return {
    ...app,
    friendCalendarOpen,
    isPersonal,
    menuOpen,
    nickname,
    personalCalendarOpen,
    profileEditing,
    setMenuOpen,
    setNickname,
    setFriendCalendarOpen,
    setPersonalCalendarOpen,
    setProfileEditing,
    switchTheme,
    tabs,
  };
}
