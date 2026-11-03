import React, {useRef, useState} from 'react';
import {
  Image,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {ChevronLeft, ChevronRight, Send, UsersRound} from 'lucide-react-native';
import {formatPostTimestamp} from '../../feed/model/formatPostTimestamp';
import {colors} from '../../../theme';
import {Question, User} from '../../../types';
import {useFriendQuestionAnswer} from '../hooks/useFriendQuestionAnswer';

function Avatar({user, small = false}: {user: User; small?: boolean}) {
  const size = small ? 28 : 34;
  return user.profileImageUrl ? (
    <Image source={{uri: user.profileImageUrl}} style={{width: size, height: size, borderRadius: size / 2}} />
  ) : (
    <View style={[styles.avatar, {width: size, height: size, borderRadius: size / 2}]}>
      <Text style={styles.avatarText}>{user.nickname[0]}</Text>
    </View>
  );
}

export function FriendQuestionCard({
  question,
  currentUserId,
  onRefresh,
}: {
  question: Question;
  currentUserId: string;
  onRefresh: () => Promise<void>;
}) {
  const [content, setContent] = useState('');
  const [pageWidth, setPageWidth] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const {submit, isSubmitting, error} = useFriendQuestionAnswer(question.groupId, question.id, onRefresh);
  const answers = question.answers ?? [];
  const canAnswer = (question.recipientIds.includes(currentUserId) || question.asker.id === currentUserId)
    && !answers.some(answer => answer.author.id === currentUserId);

  const moveTo = (index: number) => {
    const next = Math.max(0, Math.min(index, answers.length - 1));
    scrollRef.current?.scrollTo({x: pageWidth * next, animated: true});
    setPageIndex(next);
  };

  const onCardLayout = (event: LayoutChangeEvent) => {
    setPageWidth(event.nativeEvent.layout.width);
  };

  const onSwipeEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (pageWidth > 0) {
      setPageIndex(Math.min(answers.length - 1, Math.round(event.nativeEvent.contentOffset.x / pageWidth)));
    }
  };

  return (
    <View style={styles.card} testID={`question-card-${question.id}`}>
      <View style={styles.header}>
        <Avatar user={question.asker} />
        <View style={styles.headerCopy}>
          <View style={styles.authorRow}>
            <Text style={styles.author}>{question.asker.nickname}</Text>
            <Text style={styles.badge}>Q&A</Text>
          </View>
          <Text style={styles.date}>{formatPostTimestamp(question.createdAt, 'friends')}</Text>
        </View>
      </View>

      <View style={styles.questionBody}>
        <Text style={styles.questionText}>{question.content}</Text>
        {question.recipientNames?.length ? (
          <View style={styles.recipients} testID={`question-recipients-${question.id}`}>
            <UsersRound size={12} color="#E36C83" />
            <Text style={styles.recipientLabel}>받는 사람:</Text>
            {question.recipientNames.map((name, index) => (
              <View key={`${name}-${index}`} style={styles.recipientChip}>
                <Text style={styles.recipientName}>{name}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.answerHeading}>
        <Text style={styles.answerLabel}>답변 모아보기 ({question.answerCount})</Text>
        {answers.length > 1 ? (
          <View style={styles.pagerButtons}>
            <Pressable accessibilityRole="button" accessibilityLabel="이전 답변" disabled={pageIndex === 0}
              onPress={() => moveTo(pageIndex - 1)} style={styles.pagerButton}>
              <ChevronLeft size={17} color={pageIndex === 0 ? '#C8CCC8' : colors.friends.accent} />
            </Pressable>
            <Text style={styles.pageNumber}>{pageIndex + 1}/{answers.length}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="다음 답변" disabled={pageIndex >= answers.length - 1}
              onPress={() => moveTo(pageIndex + 1)} style={styles.pagerButton}>
              <ChevronRight size={17} color={pageIndex >= answers.length - 1 ? '#C8CCC8' : colors.friends.accent} />
            </Pressable>
          </View>
        ) : null}
      </View>

      {answers.length > 0 ? (
        <View onLayout={onCardLayout} style={styles.answerViewport} testID={`answer-viewport-${question.id}`}>
          {pageWidth > 0 ? (
            <ScrollView ref={scrollRef} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={onSwipeEnd} testID={`answer-carousel-${question.id}`}>
              {answers.map(answer => (
                <View key={answer.id} style={[styles.answerPage, {width: pageWidth}]}>
                  <View style={styles.answerCard}>
                    <Avatar user={answer.author} small />
                    <View style={styles.answerCopy}>
                      <Text style={styles.answerAuthor}>{answer.author.nickname}</Text>
                      <Text style={styles.answerText}>{answer.content}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
          ) : null}
        </View>
      ) : (
        <Text style={styles.emptyAnswer}>아직 답변이 없어요.</Text>
      )}

      {canAnswer ? (
        <View style={styles.inputRow}>
          <TextInput value={content} onChangeText={setContent} maxLength={500}
            placeholder="질문에 나의 답변 남기기..." placeholderTextColor="#A5AAA6"
            accessibilityLabel="질문 답변 입력" style={styles.input} />
          <Pressable accessibilityRole="button" accessibilityLabel="답변 보내기"
            disabled={!content.trim() || isSubmitting}
            onPress={async () => { if (await submit(content)) { setContent(''); } }}
            style={[styles.sendButton, (!content.trim() || isSubmitting) && styles.sendDisabled]}>
            <Send size={17} color={colors.friends.accent} />
          </Pressable>
        </View>
      ) : null}
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {marginHorizontal: 10, marginBottom: 16, padding: 16, borderRadius: 18, borderWidth: 1,
    borderColor: colors.friends.border, backgroundColor: colors.white},
  header: {flexDirection: 'row', alignItems: 'center'},
  avatar: {backgroundColor: colors.friends.accent, alignItems: 'center', justifyContent: 'center'},
  avatarText: {fontSize: 12, fontWeight: '800', color: colors.white},
  headerCopy: {marginLeft: 9},
  authorRow: {flexDirection: 'row', alignItems: 'center', gap: 5},
  author: {fontSize: 13, fontWeight: '800', color: colors.ink},
  badge: {fontSize: 9, fontWeight: '800', color: '#E36C83', backgroundColor: '#FFE9EE', borderRadius: 6, overflow: 'hidden', paddingHorizontal: 6, paddingVertical: 2},
  date: {fontSize: 10, color: colors.muted, marginTop: 3},
  questionBody: {marginTop: 14, padding: 14, borderRadius: 12, borderWidth: 1,
    borderColor: colors.friends.border, backgroundColor: colors.friends.soft},
  questionText: {fontSize: 14, lineHeight: 21, fontWeight: '700', color: colors.ink},
  recipients: {marginTop: 9, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4},
  recipientLabel: {fontSize: 10, color: colors.muted, marginRight: 2},
  recipientChip: {paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, borderWidth: 1,
    borderColor: '#E6EAE7', backgroundColor: colors.white},
  recipientName: {fontSize: 10, fontWeight: '700', color: colors.body},
  answerHeading: {marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  answerLabel: {fontSize: 11, fontWeight: '800', color: colors.muted},
  pagerButtons: {flexDirection: 'row', alignItems: 'center'},
  pagerButton: {minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center'},
  pageNumber: {fontSize: 10, color: colors.muted},
  answerViewport: {marginTop: 4},
  answerPage: {paddingRight: 1},
  answerCard: {padding: 10, flexDirection: 'row', borderRadius: 12,
    borderWidth: 1, borderColor: '#F0F0EB', backgroundColor: '#FAFAF9'},
  answerCopy: {flex: 1, marginLeft: 9},
  answerAuthor: {fontSize: 11, fontWeight: '800', color: colors.ink},
  answerText: {marginTop: 5, fontSize: 12, lineHeight: 18, color: colors.body},
  emptyAnswer: {marginTop: 10, fontSize: 11, color: colors.muted},
  inputRow: {minHeight: 42, marginTop: 14, flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#E8ECE8', borderRadius: 11, backgroundColor: '#FAFAF9'},
  input: {flex: 1, minHeight: 42, paddingHorizontal: 12, fontSize: 12, color: colors.ink},
  sendButton: {width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center'},
  sendDisabled: {opacity: 0.4},
  error: {marginTop: 8, fontSize: 11, color: colors.danger},
});
