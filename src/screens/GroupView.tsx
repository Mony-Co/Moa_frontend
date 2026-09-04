import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  AlertTriangle,
  Check,
  Copy,
  LogOut,
  Plus,
  UserPlus,
  UsersRound,
  X,
} from 'lucide-react-native';
import {useGroupManagement} from '../features/groups/hooks/useGroupManagement';
import {colors} from '../theme';

export function GroupView() {
  const {
    createError,
    createOpen,
    friendGroupsError,
    friendGroupsStatus,
    groupName,
    groups,
    handleCreate,
    handleJoin,
    inviteCode,
    isCreating,
    message,
    refreshFriendGroups,
    selectedGroup,
    selectGroup,
    setCreateOpen,
    setGroupName,
    setInviteCode,
  } = useGroupManagement();

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <UsersRound size={14} color={colors.friends.accent} />
            <Text style={styles.sectionTitle}>
              내가 소속된 그룹 ({groups.length})
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="새 그룹 만들기"
            onPress={() => setCreateOpen(true)}
            style={styles.createButton}>
            <Plus size={11} color={colors.friends.accent} />
            <Text style={styles.createButtonText}>새 그룹 만들기</Text>
          </Pressable>
        </View>

        {friendGroupsStatus === 'loading' ? (
          <Text style={styles.loadMessage}>그룹을 불러오는 중이에요.</Text>
        ) : friendGroupsStatus === 'error' ? (
          <View style={styles.loadError}>
            <Text style={styles.loadErrorText}>
              {friendGroupsError ?? '그룹 목록을 불러오지 못했어요.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="그룹 목록 다시 불러오기"
              onPress={() => {
                refreshFriendGroups();
              }}
              style={styles.retryButton}>
              <Text style={styles.retryButtonText}>다시 시도</Text>
            </Pressable>
          </View>
        ) : groups.length === 0 ? (
          <View testID="empty-group-card" style={styles.emptyGroupCard}>
            <UsersRound size={34} color={colors.ink} strokeWidth={2.4} />
            <Text style={styles.emptyGroupTitle}>
              소속된 그룹이 전혀 없습니다
            </Text>
            <Text style={styles.emptyGroupDescription}>
              새로운 그룹을 생성하거나 초대 코드를 입력해 친구와 연결되어 보세요.
            </Text>
          </View>
        ) : (
          groups.map(group => {
            const selected = group.id === selectedGroup?.id;
            return (
              <Pressable
                key={group.id}
                onPress={() => selectGroup(group.id)}
                style={[
                  styles.groupCard,
                  selected && styles.groupCardSelected,
                ]}>
                <View style={styles.groupTop}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <View style={styles.memberCount}>
                    <Text style={styles.memberCountText}>
                      {group.members.length}/5명
                    </Text>
                  </View>
                  {selected ? (
                    <Check size={12} color={colors.friends.accent} />
                  ) : null}
                </View>
                <View style={styles.codeRow}>
                  <Text style={styles.codeLabel}>초대코드</Text>
                  <Text style={styles.code}>{group.inviteCode}</Text>
                  <Copy size={11} color={colors.muted} />
                </View>
                <View style={styles.groupBottom}>
                  <View style={styles.avatarStack}>
                    {group.members.map((member, index) => (
                      <View
                        key={member.id}
                        style={[
                          styles.memberAvatar,
                          index > 0 && styles.memberAvatarOverlap,
                        ]}>
                        <Text style={styles.memberAvatarText}>
                          {member.nickname[0]}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <Text numberOfLines={1} style={styles.memberNames}>
                    {group.members.map(member => member.nickname).join(', ')}
                  </Text>
                  <LogOut size={12} color="#B8BBB7" />
                </View>
              </Pressable>
            );
          })
        )}

        <View style={styles.inviteCard}>
          <View style={styles.cardTitleRow}>
            <UserPlus size={14} color={colors.friends.accent} />
            <Text style={styles.cardTitle}>초대 코드로 그룹 가입하기</Text>
          </View>
          <View style={styles.joinRow}>
            <TextInput
              value={inviteCode}
              onChangeText={setInviteCode}
              autoCapitalize="characters"
              placeholder="예: MOA104 또는 TRIO33"
              placeholderTextColor="#B5BAB6"
              maxLength={8}
              style={styles.inviteInput}
            />
            <Pressable
              onPress={handleJoin}
              disabled={!inviteCode.trim()}
              style={[
                styles.joinButton,
                !inviteCode.trim() && styles.joinDisabled,
              ]}>
              <Text style={styles.joinButtonText}>가입</Text>
            </Pressable>
          </View>
          <View style={styles.warning}>
            <AlertTriangle size={10} color="#C6A14E" />
            <Text style={styles.warningText}>
              최대 5명 정원의 소규모 그룹입니다. 탈퇴 후에는 기존 콘텐츠에
              접근할 수 없어요.
            </Text>
          </View>
          {message ? <Text style={styles.message}>{message}</Text> : null}
        </View>
      </ScrollView>

      <Modal
        visible={createOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateOpen(false)}>
        <Pressable
          style={styles.backdrop}
          onPress={() => setCreateOpen(false)}>
          <Pressable style={styles.createSheet} onPress={() => undefined}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetTitleRow}>
                <UsersRound size={15} color={colors.friends.accent} />
                <Text style={styles.sheetTitle}>새 친구 그룹 만들기</Text>
              </View>
              <Pressable onPress={() => setCreateOpen(false)}>
                <X size={17} color={colors.muted} />
              </Pressable>
            </View>
            <Text style={styles.inputLabel}>그룹 이름</Text>
            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="그룹 이름을 입력하세요"
              placeholderTextColor="#B4B9B5"
              maxLength={30}
              style={styles.groupInput}
            />
            <Pressable
              onPress={() => {
                handleCreate();
              }}
              disabled={!groupName.trim() || isCreating}
              style={[
                styles.submitCreate,
                (!groupName.trim() || isCreating) && styles.joinDisabled,
              ]}>
              <Text style={styles.submitCreateText}>
                {isCreating ? '그룹을 만드는 중...' : '그룹 만들기'}
              </Text>
            </Pressable>
            {createError ? (
              <Text style={styles.createError}>{createError}</Text>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: 30},
  inviteCard: {
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E5F0E2',
    backgroundColor: colors.white,
  },
  cardTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  cardTitle: {fontSize: 12, fontWeight: '900', color: colors.ink},
  joinRow: {marginTop: 12, flexDirection: 'row', gap: 8},
  inviteInput: {
    flex: 1,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E3E8E4',
    fontSize: 10,
    color: colors.ink,
    backgroundColor: '#FBFCFA',
  },
  joinButton: {
    width: 58,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.friends.accent,
  },
  joinDisabled: {backgroundColor: '#E6E9E6'},
  joinButtonText: {fontSize: 10, fontWeight: '900', color: colors.white},
  warning: {
    marginTop: 9,
    padding: 10,
    flexDirection: 'row',
    gap: 5,
    borderRadius: 7,
    backgroundColor: '#FFFBEF',
  },
  warningText: {flex: 1, fontSize: 8, lineHeight: 10, color: '#8E805E'},
  message: {
    marginTop: 7,
    fontSize: 9,
    fontWeight: '700',
    color: colors.friends.accent,
  },
  sectionHeader: {
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  sectionTitle: {fontSize: 11, fontWeight: '900', color: '#626963'},
  loadMessage: {paddingVertical: 20, textAlign: 'center', fontSize: 11, color: colors.muted},
  loadError: {paddingVertical: 20, alignItems: 'center'},
  loadErrorText: {fontSize: 11, color: '#C85757'},
  retryButton: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.friends.soft,
  },
  retryButtonText: {fontSize: 10, fontWeight: '800', color: colors.friends.accent},
  emptyGroupCard: {
    minHeight: 198,
    paddingHorizontal: 20,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  emptyGroupTitle: {
    marginTop: 11,
    fontSize: 12,
    fontWeight: '900',
    color: colors.ink,
  },
  emptyGroupDescription: {
    marginTop: 7,
    textAlign: 'center',
    fontSize: 9,
    lineHeight: 14,
    color: colors.muted,
  },
  createButton: {
    height: 30,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 7,
    backgroundColor: colors.friends.soft,
  },
  createButtonText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.friends.accent,
  },
  groupCard: {
    marginBottom: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8E4',
    backgroundColor: colors.white,
  },
  groupCardSelected: {
    borderColor: colors.friends.accent,
    backgroundColor: '#FBFEFC',
  },
  groupTop: {flexDirection: 'row', alignItems: 'center', gap: 6},
  groupName: {fontSize: 12, fontWeight: '900', color: colors.ink},
  memberCount: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: colors.friends.soft,
  },
  memberCountText: {
    fontSize: 8,
    fontWeight: '800',
    color: colors.friends.accent,
  },
  codeRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  codeLabel: {fontSize: 8, color: colors.muted},
  code: {fontSize: 9, fontWeight: '900', color: '#6A706B'},
  groupBottom: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarStack: {flexDirection: 'row'},
  memberAvatar: {
    width: 29,
    height: 29,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D7E8E0',
  },
  memberAvatarOverlap: {marginLeft: -6},
  memberAvatarText: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.friends.accent,
  },
  memberNames: {
    flex: 1,
    marginLeft: 8,
    fontSize: 8,
    color: colors.muted,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(25,31,28,0.45)',
  },
  createSheet: {padding: 18, borderRadius: 16, backgroundColor: colors.white},
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  sheetTitle: {fontSize: 13, fontWeight: '900', color: colors.ink},
  inputLabel: {
    marginTop: 15,
    marginBottom: 7,
    fontSize: 10,
    fontWeight: '800',
    color: colors.muted,
  },
  groupInput: {
    height: 44,
    paddingHorizontal: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E7E3',
    fontSize: 11,
    color: colors.ink,
  },
  submitCreate: {
    height: 44,
    marginTop: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.friends.accent,
  },
  submitCreateText: {fontSize: 11, fontWeight: '900', color: colors.white},
  createError: {marginTop: 9, textAlign: 'center', fontSize: 10, color: '#C85757'},
});
