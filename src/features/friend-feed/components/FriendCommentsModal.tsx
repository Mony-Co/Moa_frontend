import React, {useState} from 'react';
import {Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {X} from 'lucide-react-native';
import {colors} from '../../../theme';
import {formatPostTimestamp} from '../../feed/model/formatPostTimestamp';
import {useFriendComments} from '../hooks/useFriendComments';

interface Props {
  groupId: string;
  postId: string;
  userId: string;
  onClose: () => void;
  onCountChange: (count: number) => void;
}

export function FriendCommentsModal({groupId, postId, userId, onClose, onCountChange}: Props) {
  const {comments, status, error, pending, refresh, create, update, remove} = useFriendComments(groupId, postId, onCountChange);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const canSubmit = draft.trim().length > 0 && !pending && status === 'ready';
  const close = () => { if (!pending) { onClose(); } };

  const submit = async () => {
    if (!canSubmit) { return; }
    const content = draft.trim();
    const succeeded = editingId ? await update(editingId, content) : await create(content);
    if (succeeded) {
      setDraft('');
      setEditingId(null);
    }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>댓글 {status === 'ready' ? comments.length : ''}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="댓글 닫기" disabled={pending} onPress={close} style={styles.iconButton}>
              <X size={20} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
            {status === 'loading' ? <Text style={styles.message}>댓글을 불러오는 중이에요.</Text> : null}
            {status === 'error' ? (
              <View style={styles.messageBox}>
                <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="댓글 다시 시도" onPress={refresh} style={styles.actionButton}>
                  <Text style={styles.actionText}>다시 시도</Text>
                </Pressable>
              </View>
            ) : null}
            {status === 'denied' ? <Text accessibilityRole="alert" style={styles.error}>{error ?? '이 댓글에 접근할 수 없어요.'}</Text> : null}
            {status === 'ready' && comments.length === 0 ? <Text style={styles.message}>아직 댓글이 없어요. 첫 댓글을 남겨보세요.</Text> : null}
            {status === 'ready' ? comments.map(comment => {
              const canManage = comment.authorOwned && comment.author.id === userId;
              return (
                <View key={comment.id} style={styles.comment}>
                  <View style={styles.avatar}>{comment.author.profileImageUrl ? <Image source={{uri: comment.author.profileImageUrl}} style={styles.avatarImage} accessibilityLabel={`${comment.author.nickname} 프로필 이미지`} /> : <Text style={styles.avatarText}>{comment.author.nickname[0]}</Text>}</View>
                  <View style={styles.commentBody}>
                    <View style={styles.authorRow}>
                      <Text style={styles.author}>{comment.author.nickname}</Text>
                      <Text style={styles.time}>{formatPostTimestamp(comment.createdAt, 'friends')}</Text>
                    </View>
                    <Text style={styles.content}>{comment.content}</Text>
                    {canManage ? (
                      <View style={styles.actions}>
                        <Pressable accessibilityRole="button" accessibilityLabel={`${comment.author.nickname} 댓글 수정`} disabled={pending} onPress={() => { setEditingId(comment.id); setDeletingId(null); setDraft(comment.content); }} style={styles.smallButton}><Text style={styles.smallText}>수정</Text></Pressable>
                        <Pressable accessibilityRole="button" accessibilityLabel={`${comment.author.nickname} 댓글 삭제`} disabled={pending} onPress={() => setDeletingId(comment.id)} style={styles.smallButton}><Text style={styles.smallText}>삭제</Text></Pressable>
                      </View>
                    ) : null}
                    {deletingId === comment.id ? (
                      <View style={styles.deleteRow}>
                        <Text style={styles.deleteText}>이 댓글을 삭제할까요?</Text>
                        <Pressable accessibilityRole="button" accessibilityLabel="댓글 삭제 확인" disabled={pending} onPress={async () => { if (await remove(comment.id)) { setDeletingId(null); } }} style={styles.smallButton}><Text style={styles.deleteText}>삭제</Text></Pressable>
                        <Pressable accessibilityRole="button" accessibilityLabel="댓글 삭제 취소" disabled={pending} onPress={() => setDeletingId(null)} style={styles.smallButton}><Text style={styles.smallText}>취소</Text></Pressable>
                      </View>
                    ) : null}
                  </View>
                </View>
              );
            }) : null}
          </ScrollView>
          {status === 'ready' ? (
            <View style={styles.footer}>
              {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
              {editingId ? <Pressable accessibilityRole="button" accessibilityLabel="댓글 수정 취소" onPress={() => { setEditingId(null); setDraft(''); }}><Text style={styles.smallText}>수정 취소</Text></Pressable> : null}
              <View style={styles.inputRow}>
                <TextInput accessibilityLabel="댓글 입력" placeholder="댓글을 입력해 주세요" value={draft} onChangeText={setDraft} editable={!pending} multiline style={styles.input} />
                <Pressable accessibilityRole="button" accessibilityLabel={editingId ? '댓글 수정 완료' : '댓글 등록'} accessibilityState={{disabled: !canSubmit}} disabled={!canSubmit} onPress={submit} style={[styles.sendButton, !canSubmit && styles.disabled]}><Text style={styles.sendText}>{pending ? '저장 중' : editingId ? '수정' : '등록'}</Text></Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(25,31,28,0.48)'},
  sheet: {maxHeight: '80%', minHeight: 300, padding: 18, paddingBottom: 28, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: colors.white},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  title: {fontSize: 17, fontWeight: '900', color: colors.ink},
  iconButton: {width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
  list: {flexGrow: 0, marginTop: 12},
  messageBox: {alignItems: 'center'},
  message: {paddingVertical: 25, textAlign: 'center', color: colors.muted},
  error: {paddingVertical: 10, color: '#C94454', textAlign: 'center'},
  actionButton: {minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 9, backgroundColor: colors.friends.accent},
  actionText: {color: colors.white, fontWeight: '800'},
  comment: {flexDirection: 'row', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#EDF0EC'},
  avatar: {width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.friends.soft},
  avatarImage: {width: 32, height: 32, borderRadius: 16},
  avatarText: {fontWeight: '800', color: colors.friends.accent},
  commentBody: {flex: 1, marginLeft: 9},
  authorRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  author: {fontSize: 13, fontWeight: '800', color: colors.ink},
  time: {fontSize: 10, color: colors.muted},
  content: {marginTop: 5, fontSize: 13, lineHeight: 19, color: colors.ink},
  actions: {flexDirection: 'row', marginTop: 4},
  smallButton: {minWidth: 44, minHeight: 44, justifyContent: 'center'},
  smallText: {fontSize: 11, color: colors.muted},
  deleteRow: {flexDirection: 'row', alignItems: 'center', gap: 5},
  deleteText: {fontSize: 11, color: '#C94454'},
  footer: {paddingTop: 8, borderTopWidth: 1, borderTopColor: '#EDF0EC'},
  inputRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  input: {flex: 1, minHeight: 44, maxHeight: 100, paddingHorizontal: 10, color: colors.ink, borderWidth: 1, borderColor: '#DDE4DC', borderRadius: 9},
  sendButton: {minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: colors.friends.accent},
  disabled: {opacity: 0.45},
  sendText: {fontSize: 12, fontWeight: '800', color: colors.white},
});
