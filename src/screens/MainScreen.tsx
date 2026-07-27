import React, {useState} from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  BarChart3,
  BookHeart,
  ChevronDown,
  LogOut,
  Menu,
  PenLine,
  UsersRound,
  X,
} from 'lucide-react-native';
import {useApp} from '../state/AppContext';
import {colors, radius} from '../theme';
import {AppTab, ThemeMode} from '../types';
import {FeedView} from './FeedView';
import {GroupView} from './GroupView';
import {StatsView} from './StatsView';
import {WriteView} from './WriteView';

export function MainScreen() {
  const {
    user,
    currentTheme,
    activeTab,
    selectedGroup,
    groups,
    setActiveTab,
    changeTheme,
    selectGroup,
    logout,
  } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const isPersonal = currentTheme === 'personal';
  const palette = isPersonal ? colors.personal : colors.friends;
  const tabs: Array<{
    id: AppTab;
    label: string;
    icon: typeof BookHeart;
  }> = [
    {id: 'feed', label: '피드', icon: BookHeart},
    {id: 'write', label: '기록 작성', icon: PenLine},
    isPersonal
      ? {id: 'stats', label: '통계', icon: BarChart3}
      : {id: 'group', label: '그룹', icon: UsersRound},
  ];

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: palette.background}]}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="메뉴 열기"
          onPress={() => setMenuOpen(true)}
          style={styles.headerButton}>
          <Menu size={23} color={colors.ink} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={[styles.dot, {backgroundColor: palette.accent}]} />
          <Text style={styles.headerTitle}>
            {isPersonal ? '개인 피드' : selectedGroup?.name ?? '친구 피드'}
          </Text>
          {!isPersonal ? <ChevronDown size={14} color={colors.muted} /> : null}
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.nickname[0]}</Text>
        </View>
      </View>

      <View style={styles.themeToggle}>
        {(['personal', 'friends'] as ThemeMode[]).map(theme => (
          <Pressable
            key={theme}
            onPress={() => changeTheme(theme)}
            style={[
              styles.themeButton,
              currentTheme === theme && {
                backgroundColor:
                  theme === 'personal'
                    ? colors.personal.accent
                    : colors.friends.accent,
              },
            ]}>
            <Text
              style={[
                styles.themeText,
                currentTheme === theme && styles.themeTextSelected,
              ]}>
              {theme === 'personal' ? '나만의 기록' : '친구와 함께'}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.body}>
        {activeTab === 'feed' ? <FeedView /> : null}
        {activeTab === 'write' ? <WriteView /> : null}
        {activeTab === 'stats' ? <StatsView /> : null}
        {activeTab === 'group' ? <GroupView /> : null}
      </View>

      <View style={styles.bottomNav}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              accessibilityRole="tab"
              accessibilityState={{selected}}
              style={styles.tab}>
              <View
                style={[
                  tab.id === 'write' && styles.writeIcon,
                  tab.id === 'write' &&
                    selected && {backgroundColor: palette.accent},
                ]}>
                <Icon
                  size={tab.id === 'write' ? 21 : 20}
                  color={
                    selected
                      ? tab.id === 'write'
                        ? colors.white
                        : palette.accent
                      : '#A59D95'
                  }
                />
              </View>
              <Text
                style={[
                  styles.tabLabel,
                  selected && {color: palette.accent},
                ]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)}>
          <Pressable style={styles.drawer} onPress={() => undefined}>
            <View style={styles.drawerHeader}>
              <View style={styles.drawerAvatar}>
                <Text style={styles.drawerAvatarText}>{user?.nickname[0]}</Text>
              </View>
              <View style={styles.drawerUser}>
                <Text style={styles.drawerName}>{user?.nickname}</Text>
                <Text style={styles.drawerMeta}>오늘의 조각을 모으는 중</Text>
              </View>
              <Pressable onPress={() => setMenuOpen(false)}>
                <X size={22} color={colors.muted} />
              </Pressable>
            </View>

            <Text style={styles.drawerSection}>테마 전환</Text>
            <View style={styles.drawerThemeRow}>
              {(['personal', 'friends'] as ThemeMode[]).map(theme => (
                <Pressable
                  key={theme}
                  onPress={() => {
                    changeTheme(theme);
                    setMenuOpen(false);
                  }}
                  style={[
                    styles.drawerTheme,
                    currentTheme === theme && {
                      borderColor:
                        theme === 'personal'
                          ? colors.personal.accent
                          : colors.friends.accent,
                    },
                  ]}>
                  <Text style={styles.drawerThemeText}>
                    {theme === 'personal' ? '개인 테마' : '친구 테마'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.drawerSection}>내 그룹</Text>
            {groups.map(group => (
              <Pressable
                key={group.id}
                onPress={() => {
                  selectGroup(group.id);
                  changeTheme('friends');
                  setMenuOpen(false);
                }}
                style={styles.drawerGroup}>
                <UsersRound size={17} color={colors.friends.accent} />
                <Text style={styles.drawerGroupName}>{group.name}</Text>
                <Text style={styles.drawerGroupCount}>
                  {group.members.length}명
                </Text>
              </Pressable>
            ))}

            <Pressable
              onPress={() => {
                setMenuOpen(false);
                logout();
              }}
              style={styles.logout}>
              <LogOut size={18} color={colors.danger} />
              <Text style={styles.logoutText}>로그아웃</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1},
  header: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  headerButton: {width: 38, height: 38, justifyContent: 'center'},
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  dot: {width: 7, height: 7, borderRadius: 4},
  headerTitle: {fontSize: 14, fontWeight: '900', color: colors.ink},
  avatar: {
    width: 33,
    height: 33,
    borderRadius: 17,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {fontWeight: '900', color: colors.ink},
  themeToggle: {
    margin: 12,
    padding: 4,
    flexDirection: 'row',
    borderRadius: radius.pill,
    backgroundColor: '#E9E3DC',
  },
  themeButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: radius.pill,
  },
  themeText: {fontSize: 11, fontWeight: '800', color: colors.muted},
  themeTextSelected: {color: colors.white},
  body: {flex: 1},
  bottomNav: {
    height: 74,
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingBottom: 5,
  },
  tab: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  writeIcon: {
    width: 39,
    height: 39,
    marginTop: -15,
    borderRadius: 20,
    backgroundColor: '#EFEAE4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {marginTop: 4, fontSize: 9, fontWeight: '800', color: '#A59D95'},
  backdrop: {flex: 1, backgroundColor: 'rgba(25,20,16,0.38)'},
  drawer: {
    width: '84%',
    height: '100%',
    padding: 22,
    paddingTop: 54,
    backgroundColor: colors.white,
  },
  drawerHeader: {flexDirection: 'row', alignItems: 'center'},
  drawerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.personal.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerAvatarText: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.personal.accent,
  },
  drawerUser: {flex: 1, marginLeft: 12},
  drawerName: {fontSize: 16, fontWeight: '900', color: colors.ink},
  drawerMeta: {fontSize: 10, color: colors.muted, marginTop: 3},
  drawerSection: {
    marginTop: 28,
    marginBottom: 10,
    fontSize: 10,
    fontWeight: '900',
    color: colors.muted,
    letterSpacing: 1,
  },
  drawerThemeRow: {flexDirection: 'row', gap: 8},
  drawerTheme: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  drawerThemeText: {fontSize: 11, fontWeight: '800', color: colors.ink},
  drawerGroup: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F2EEE9',
  },
  drawerGroupName: {flex: 1, fontSize: 12, fontWeight: '700', color: colors.ink},
  drawerGroupCount: {fontSize: 9, color: colors.muted},
  logout: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: '#FFF1F0',
  },
  logoutText: {fontSize: 12, fontWeight: '800', color: colors.danger},
});
