import React, {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {Copy, Plus, UserPlus, UsersRound} from 'lucide-react-native';
import {useApp} from '../state/AppContext';
import {colors, radius} from '../theme';

export function GroupView() {
  const {groups, selectedGroup, selectGroup, createGroup, joinGroup} = useApp();
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [message, setMessage] = useState('');

  const handleCreate = () => {
    createGroup(groupName);
    setGroupName('');
    setMessage('새 그룹을 만들었습니다.');
  };

  const handleJoin = () => {
    setMessage(joinGroup(inviteCode));
    setInviteCode('');
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>친구 그룹</Text>
      <Text style={styles.subtitle}>가까운 친구들과 마음을 나눠보세요.</Text>

      <Text style={styles.sectionTitle}>내 그룹</Text>
      {groups.map(group => {
        const selected = group.id === selectedGroup?.id;
        return (
          <Pressable
            key={group.id}
            onPress={() => selectGroup(group.id)}
            style={[styles.groupCard, selected && styles.groupCardSelected]}>
            <View style={styles.groupIcon}>
              <UsersRound size={21} color={colors.friends.accent} />
            </View>
            <View style={styles.groupInfo}>
              <Text style={styles.groupName}>{group.name}</Text>
              <Text style={styles.groupMeta}>
                {group.members.length}/5명 · {group.inviteCode}
              </Text>
            </View>
            <Copy size={17} color={colors.muted} />
          </Pressable>
        );
      })}

      <View style={styles.formCard}>
        <View style={styles.formTitle}>
          <Plus size={18} color={colors.friends.accent} />
          <Text style={styles.formTitleText}>새 그룹 만들기</Text>
        </View>
        <TextInput
          value={groupName}
          onChangeText={setGroupName}
          placeholder="그룹 이름"
          placeholderTextColor="#B4ACA4"
          maxLength={30}
          style={styles.input}
        />
        <Pressable
          onPress={handleCreate}
          disabled={!groupName.trim()}
          style={[styles.action, !groupName.trim() && styles.actionDisabled]}>
          <Text style={styles.actionText}>그룹 만들기</Text>
        </Pressable>
      </View>

      <View style={styles.formCard}>
        <View style={styles.formTitle}>
          <UserPlus size={18} color={colors.friends.accent} />
          <Text style={styles.formTitleText}>초대 코드로 참여</Text>
        </View>
        <TextInput
          value={inviteCode}
          onChangeText={setInviteCode}
          autoCapitalize="characters"
          placeholder="예: MOA104"
          placeholderTextColor="#B4ACA4"
          maxLength={6}
          style={styles.input}
        />
        <Pressable
          onPress={handleJoin}
          disabled={!inviteCode.trim()}
          style={[styles.action, !inviteCode.trim() && styles.actionDisabled]}>
          <Text style={styles.actionText}>참여하기</Text>
        </Pressable>
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 20, paddingBottom: 40},
  title: {fontSize: 21, fontWeight: '900', color: colors.ink},
  subtitle: {marginTop: 5, color: colors.muted, fontSize: 11},
  sectionTitle: {
    marginTop: 24,
    marginBottom: 10,
    fontSize: 12,
    fontWeight: '800',
    color: colors.muted,
  },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  groupCardSelected: {
    borderColor: colors.friends.accent,
    backgroundColor: colors.friends.soft,
  },
  groupIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.friends.soft,
  },
  groupInfo: {flex: 1, marginLeft: 11},
  groupName: {fontSize: 13, fontWeight: '900', color: colors.ink},
  groupMeta: {fontSize: 10, color: colors.muted, marginTop: 3},
  formCard: {
    marginTop: 14,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  formTitle: {flexDirection: 'row', alignItems: 'center', gap: 7},
  formTitleText: {fontSize: 13, fontWeight: '900', color: colors.ink},
  input: {
    height: 46,
    marginTop: 13,
    paddingHorizontal: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#FAF9F7',
    color: colors.ink,
    fontSize: 12,
  },
  action: {
    height: 43,
    marginTop: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.friends.accent,
  },
  actionDisabled: {backgroundColor: '#C9D4D0'},
  actionText: {color: colors.white, fontSize: 12, fontWeight: '900'},
  message: {marginTop: 10, color: colors.muted, fontSize: 10},
});
