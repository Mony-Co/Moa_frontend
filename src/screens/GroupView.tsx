import React, {useState} from 'react';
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
import {useApp} from '../state/AppContext';
import {colors} from '../theme';

export function GroupView() {
  const {groups, selectedGroup, selectGroup, createGroup, joinGroup} = useApp();
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [message, setMessage] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const handleCreate = () => {
    if (!groupName.trim()) {
      return;
    }
    createGroup(groupName);
    setGroupName('');
    setCreateOpen(false);
  };

  const handleJoin = () => {
    setMessage(joinGroup(inviteCode));
    setInviteCode('');
  };

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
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

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>내가 소속된 그룹 ({groups.length})</Text>
          <Pressable
            onPress={() => setCreateOpen(true)}
            style={styles.createButton}>
            <Plus size={11} color={colors.friends.accent} />
            <Text style={styles.createButtonText}>새 그룹 만들기</Text>
          </Pressable>
        </View>

        {groups.map(group => {
          const selected = group.id === selectedGroup?.id;
          return (
            <Pressable
              key={group.id}
              onPress={() => selectGroup(group.id)}
              style={[styles.groupCard, selected && styles.groupCardSelected]}>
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
        })}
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
              onPress={handleCreate}
              disabled={!groupName.trim()}
              style={[
                styles.submitCreate,
                !groupName.trim() && styles.joinDisabled,
              ]}>
              <Text style={styles.submitCreateText}>그룹 만들기</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  content: {padding: 13, paddingBottom: 25},
  inviteCard: {
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E5F0E2',
    backgroundColor: colors.white,
  },
  cardTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  cardTitle: {fontSize: 10, fontWeight: '900', color: colors.ink},
  joinRow: {marginTop: 11, flexDirection: 'row', gap: 7},
  inviteInput: {
    flex: 1,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E3E8E4',
    fontSize: 8,
    color: colors.ink,
    backgroundColor: '#FBFCFA',
  },
  joinButton: {
    width: 51,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.friends.accent,
  },
  joinDisabled: {backgroundColor: '#E6E9E6'},
  joinButtonText: {fontSize: 8, fontWeight: '900', color: colors.white},
  warning: {
    marginTop: 9,
    padding: 8,
    flexDirection: 'row',
    gap: 5,
    borderRadius: 7,
    backgroundColor: '#FFFBEF',
  },
  warningText: {flex: 1, fontSize: 6, lineHeight: 10, color: '#8E805E'},
  message: {
    marginTop: 7,
    fontSize: 7,
    fontWeight: '700',
    color: colors.friends.accent,
  },
  sectionHeader: {
    marginTop: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {fontSize: 9, fontWeight: '900', color: '#626963'},
  createButton: {
    height: 25,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 7,
    backgroundColor: colors.friends.soft,
  },
  createButtonText: {
    fontSize: 7,
    fontWeight: '800',
    color: colors.friends.accent,
  },
  groupCard: {
    marginBottom: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8E4',
    backgroundColor: colors.white,
  },
  groupCardSelected: {
    borderColor: colors.friends.accent,
    backgroundColor: '#FBFEFC',
  },
  groupTop: {flexDirection: 'row', alignItems: 'center', gap: 6},
  groupName: {fontSize: 10, fontWeight: '900', color: colors.ink},
  memberCount: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: colors.friends.soft,
  },
  memberCountText: {
    fontSize: 6,
    fontWeight: '800',
    color: colors.friends.accent,
  },
  codeRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  codeLabel: {fontSize: 6, color: colors.muted},
  code: {fontSize: 7, fontWeight: '900', color: '#6A706B'},
  groupBottom: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarStack: {flexDirection: 'row'},
  memberAvatar: {
    width: 25,
    height: 25,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D7E8E0',
  },
  memberAvatarOverlap: {marginLeft: -6},
  memberAvatarText: {
    fontSize: 7,
    fontWeight: '900',
    color: colors.friends.accent,
  },
  memberNames: {
    flex: 1,
    marginLeft: 8,
    fontSize: 6,
    color: colors.muted,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(25,31,28,0.45)',
  },
  createSheet: {padding: 16, borderRadius: 14, backgroundColor: colors.white},
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  sheetTitle: {fontSize: 11, fontWeight: '900', color: colors.ink},
  inputLabel: {
    marginTop: 15,
    marginBottom: 7,
    fontSize: 8,
    fontWeight: '800',
    color: colors.muted,
  },
  groupInput: {
    height: 39,
    paddingHorizontal: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E7E3',
    fontSize: 9,
    color: colors.ink,
  },
  submitCreate: {
    height: 39,
    marginTop: 13,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.friends.accent,
  },
  submitCreateText: {fontSize: 9, fontWeight: '900', color: colors.white},
});
