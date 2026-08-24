import React, {useState} from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  BarChart3,
  BookHeart,
  CalendarDays,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Pencil,
  Plus,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react-native';
import {useApp} from '../state/AppContext';
import {colors} from '../theme';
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
  const [groupPickerOpen, setGroupPickerOpen] = useState(false);
  const [profileEditing, setProfileEditing] = useState(false);
  const [personalCalendarOpen, setPersonalCalendarOpen] = useState(false);
  const [nickname, setNickname] = useState(user?.nickname ?? '은정');
  const isPersonal = currentTheme === 'personal';
  const palette = isPersonal ? colors.personal : colors.friends;
  const tabs: Array<{
    id: AppTab;
    label: string;
    icon: typeof BookHeart;
  }> = [
    {id: 'feed', label: '피드', icon: BookHeart},
    {id: 'write', label: '기록 작성', icon: Plus},
    isPersonal
      ? {id: 'stats', label: '통계', icon: BarChart3}
      : {id: 'group', label: '그룹 관리', icon: UsersRound},
  ];

  const switchTheme = (theme: ThemeMode) => {
    changeTheme(theme);
    setMenuOpen(false);
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, {backgroundColor: palette.background}]}>
      <View
        style={[
          styles.header,
          isPersonal ? styles.personalHeader : styles.friendsHeader,
        ]}>
        <Pressable
          accessibilityLabel="메뉴 열기"
          onPress={() => setMenuOpen(true)}
          style={styles.headerButton}>
          <Menu size={isPersonal ? 22 : 20} color="#45534D" />
        </Pressable>

        <Pressable
          accessibilityRole={isPersonal ? undefined : 'button'}
          accessibilityLabel={
            isPersonal ? undefined : '친구 그룹 선택'
          }
          onPress={() => !isPersonal && setGroupPickerOpen(true)}
          style={styles.headerCenter}>
          <View style={[styles.dot, {backgroundColor: palette.accent}]} />
          <Text
            style={[styles.headerTitle, isPersonal && styles.personalHeaderTitle]}>
            {isPersonal ? '개인 피드' : selectedGroup?.name ?? '친구 피드'}
          </Text>
          {!isPersonal ? (
            <ChevronDown size={12} color={colors.muted} />
          ) : null}
        </Pressable>

        {activeTab !== 'stats' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="달력 보기"
            onPress={() => {
              setActiveTab('feed');
              if (isPersonal) {
                setPersonalCalendarOpen(true);
              }
            }}
            style={styles.calendarButton}>
            <CalendarDays size={isPersonal ? 22 : 20} color="#45534D" />
          </Pressable>
        ) : (
          <View style={styles.headerRightPlaceholder} />
        )}
      </View>

      <View style={styles.body}>
        {activeTab === 'feed' ? (
          <FeedView
            calendarOpen={personalCalendarOpen}
            onCalendarOpenChange={setPersonalCalendarOpen}
          />
        ) : null}
        {activeTab === 'write' ? <WriteView /> : null}
        {activeTab === 'stats' ? <StatsView /> : null}
        {activeTab === 'group' ? <GroupView /> : null}
      </View>

      <View style={styles.bottomNav}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          const isWrite = tab.id === 'write';
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              accessibilityRole="tab"
              accessibilityState={{selected}}
              style={styles.tab}>
              <View
                style={[
                  isWrite && styles.writeIcon,
                  isWrite &&
                    selected && {backgroundColor: palette.accent},
                ]}>
                <Icon
                  size={isWrite ? 20 : 18}
                  strokeWidth={isWrite ? 1.7 : 1.6}
                  color={
                    selected
                      ? isWrite
                        ? colors.white
                        : palette.accent
                      : '#C5C8C4'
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
              {selected && !isWrite ? (
                <View
                  style={[styles.tabDot, {backgroundColor: palette.accent}]}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <Modal
        visible={groupPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setGroupPickerOpen(false)}>
        <Pressable
          style={styles.clearBackdrop}
          onPress={() => setGroupPickerOpen(false)}>
          <Pressable style={styles.groupPicker} onPress={() => undefined}>
            {groups.map(group => {
              const selected = group.id === selectedGroup?.id;
              return (
                <Pressable
                  key={group.id}
                  onPress={() => {
                    selectGroup(group.id);
                    setGroupPickerOpen(false);
                  }}
                  style={styles.groupPickerRow}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.groupPickerText,
                      selected && {color: colors.friends.accent},
                    ]}>
                    {group.name}
                  </Text>
                  <Text style={styles.groupPickerCount}>
                    {group.members.length}명
                  </Text>
                  {selected ? (
                    <Check size={13} color={colors.friends.accent} />
                  ) : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)}>
          <Pressable style={styles.drawer} onPress={() => undefined}>
            <View style={styles.drawerTitleRow}>
              <Text style={styles.brand}>모아</Text>
              <Pressable
                accessibilityLabel="메뉴 닫기"
                onPress={() => setMenuOpen(false)}
                style={styles.closeButton}>
                <X size={17} color={colors.muted} />
              </Pressable>
            </View>

            <View style={styles.profileRow}>
              <View style={styles.drawerAvatar}>
                <UserRound size={25} color="#74746F" />
              </View>
              <View style={styles.drawerUser}>
                <Text style={styles.drawerName}>{nickname}</Text>
                <Text style={styles.drawerMeta}>카카오 계정 연동됨</Text>
              </View>
              <Pressable
                accessibilityLabel="프로필 수정"
                onPress={() => setProfileEditing(value => !value)}
                style={styles.editButton}>
                <Pencil size={16} color={colors.muted} />
              </Pressable>
            </View>

            {profileEditing ? (
              <View style={styles.profileEditor}>
                <Text style={styles.editorLabel}>프로필 수정</Text>
                <TextInput
                  value={nickname}
                  onChangeText={setNickname}
                  maxLength={10}
                  style={styles.nicknameInput}
                />
                <View style={styles.avatarOptions}>
                  {['은', '정', '🍃', '🌿', '🌱', '🌼'].map(option => (
                    <View key={option} style={styles.avatarOption}>
                      <Text style={styles.avatarOptionText}>{option}</Text>
                    </View>
                  ))}
                </View>
                <Pressable
                  onPress={() => setProfileEditing(false)}
                  style={styles.saveProfile}>
                  <Text style={styles.saveProfileText}>저장</Text>
                </Pressable>
              </View>
            ) : null}

            <Text style={styles.drawerSection}>테마 선택</Text>
            <ThemeCard
              title="개인 테마"
              description="나만의 아늑한 비공개 수첩"
              theme="personal"
              selected={currentTheme === 'personal'}
              onPress={switchTheme}
            />
            <ThemeCard
              title="친구 테마"
              description="친구들과 나누는 소소한 일상"
              theme="friends"
              selected={currentTheme === 'friends'}
              onPress={switchTheme}
            />

            {currentTheme === 'friends' ? (
              <>
                <Text style={styles.drawerSection}>내 친구 그룹</Text>
                {groups.map(group => {
                  const selected = group.id === selectedGroup?.id;
                  return (
                    <Pressable
                      key={group.id}
                      onPress={() => {
                        selectGroup(group.id);
                        changeTheme('friends');
                        setMenuOpen(false);
                      }}
                      style={[
                        styles.drawerGroup,
                        selected && styles.drawerGroupSelected,
                      ]}>
                      <View
                        style={[
                          styles.groupBullet,
                          selected && {
                            backgroundColor: colors.friends.accent,
                          },
                        ]}
                      />
                      <Text style={styles.drawerGroupName}>{group.name}</Text>
                      <Text style={styles.drawerGroupCount}>
                        ({group.members.length}명)
                      </Text>
                    </Pressable>
                  );
                })}
              </>
            ) : null}

            <Pressable
              onPress={() => {
                setMenuOpen(false);
                logout();
              }}
              style={styles.logout}>
              <LogOut size={14} color="#777873" />
              <Text style={styles.logoutText}>로그아웃</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function ThemeCard({
  title,
  description,
  theme,
  selected,
  onPress,
}: {
  title: string;
  description: string;
  theme: ThemeMode;
  selected: boolean;
  onPress: (theme: ThemeMode) => void;
}) {
  const accent =
    theme === 'personal' ? colors.personal.accent : colors.friends.accent;
  const Icon = theme === 'personal' ? UserRound : UsersRound;
  return (
    <Pressable
      onPress={() => onPress(theme)}
      style={[
        styles.drawerTheme,
        selected && {borderColor: accent, backgroundColor: `${accent}0B`},
      ]}>
      <View style={[styles.themeIcon, {backgroundColor: `${accent}12`}]}>
        <Icon size={16} color={accent} />
      </View>
      <View style={styles.themeCopy}>
        <Text style={[styles.drawerThemeTitle, selected && {color: accent}]}>
          {title}
        </Text>
        <Text style={styles.drawerThemeDescription}>{description}</Text>
      </View>
      {selected ? <Check size={15} color={accent} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1},
  header: {
    height: 56,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5E0',
  },
  personalHeader: {
    height: 60,
    backgroundColor: '#FFF9F0',
    borderBottomColor: colors.line,
  },
  friendsHeader: {
    backgroundColor: colors.friends.background,
    borderBottomColor: '#E0EEDF',
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {width: 5, height: 5, borderRadius: 3},
  headerTitle: {fontSize: 12, fontWeight: '900', color: '#37413D'},
  personalHeaderTitle: {fontSize: 14},
  calendarButton: {
    width: 40,
    height: 40,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  headerRightPlaceholder: {width: 40, height: 40},
  body: {flex: 1},
  bottomNav: {
    height: 66,
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.98)',
    borderTopWidth: 1,
    borderTopColor: '#EBEEE9',
    paddingBottom: 3,
  },
  tab: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  writeIcon: {
    width: 38,
    height: 38,
    marginTop: -13,
    borderRadius: 20,
    backgroundColor: '#F4F4F1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#69645F',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 2,
  },
  tabLabel: {marginTop: 4, fontSize: 8, fontWeight: '700', color: '#C2C5C1'},
  tabDot: {width: 4, height: 4, borderRadius: 2, marginTop: 4},
  clearBackdrop: {flex: 1, backgroundColor: 'rgba(0,0,0,0.04)'},
  groupPicker: {
    position: 'absolute',
    top: 70,
    alignSelf: 'center',
    width: 176,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE5E0',
    backgroundColor: colors.white,
    shadowColor: '#3A4B44',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 7,
  },
  groupPickerRow: {
    minHeight: 35,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  groupPickerText: {
    flex: 1,
    fontSize: 10,
    fontWeight: '800',
    color: colors.ink,
  },
  groupPickerCount: {fontSize: 8, color: colors.muted},
  backdrop: {flex: 1, backgroundColor: 'rgba(20,25,22,0.35)'},
  drawer: {
    width: '78%',
    height: '100%',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 13,
    backgroundColor: colors.white,
  },
  drawerTitleRow: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EC',
  },
  brand: {fontSize: 15, fontWeight: '900', color: colors.ink},
  closeButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileRow: {
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerAvatar: {
    width: 41,
    height: 41,
    borderRadius: 21,
    backgroundColor: '#F2F3F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerUser: {flex: 1, marginLeft: 11},
  drawerName: {fontSize: 13, fontWeight: '900', color: colors.ink},
  drawerMeta: {fontSize: 8, color: colors.muted, marginTop: 3},
  editButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileEditor: {
    marginTop: -8,
    marginBottom: 13,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#FAFAF8',
  },
  editorLabel: {fontSize: 9, fontWeight: '800', color: colors.muted},
  nicknameInput: {
    height: 36,
    marginTop: 7,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E1E2DE',
    borderRadius: 8,
    color: colors.ink,
    fontSize: 10,
    backgroundColor: colors.white,
  },
  avatarOptions: {
    marginTop: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  avatarOption: {
    width: 27,
    height: 27,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECEEEA',
  },
  avatarOptionText: {fontSize: 10, color: colors.ink},
  saveProfile: {
    height: 31,
    marginTop: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.personal.accent,
  },
  saveProfileText: {fontSize: 9, fontWeight: '900', color: colors.white},
  drawerSection: {
    marginTop: 8,
    marginBottom: 8,
    fontSize: 9,
    fontWeight: '700',
    color: colors.muted,
  },
  drawerTheme: {
    minHeight: 52,
    marginBottom: 8,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E7E9E5',
    backgroundColor: colors.white,
  },
  themeIcon: {
    width: 29,
    height: 29,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeCopy: {flex: 1, marginLeft: 9},
  drawerThemeTitle: {fontSize: 10, fontWeight: '900', color: colors.ink},
  drawerThemeDescription: {fontSize: 7, color: colors.muted, marginTop: 3},
  drawerGroup: {
    height: 34,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 7,
  },
  drawerGroupSelected: {backgroundColor: colors.friends.soft},
  groupBullet: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C2C8C4',
  },
  drawerGroupName: {
    flex: 1,
    marginLeft: 8,
    fontSize: 9,
    fontWeight: '800',
    color: colors.ink,
  },
  drawerGroupCount: {fontSize: 7, color: colors.muted},
  logout: {
    marginTop: 'auto',
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E3DF',
  },
  logoutText: {fontSize: 9, fontWeight: '700', color: '#777873'},
});
