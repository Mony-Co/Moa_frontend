import React, {useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {HelpCircle, LockKeyhole, Sparkles} from 'lucide-react-native';
import {PostCard} from '../components/PostCard';
import {useApp} from '../state/AppContext';
import {colors, radius} from '../theme';

export function FeedView() {
  const {
    currentTheme,
    selectedGroup,
    posts,
    questions,
    toggleReaction,
  } = useApp();
  const [friendTab, setFriendTab] = useState<'feed' | 'questions'>('feed');
  const isPersonal = currentTheme === 'personal';
  const accent = isPersonal
    ? colors.personal.accent
    : colors.friends.accent;

  const visiblePosts = useMemo(
    () =>
      posts.filter(post =>
        isPersonal
          ? post.type === 'personal'
          : post.groupId === selectedGroup?.id && post.type !== 'personal',
      ),
    [isPersonal, posts, selectedGroup?.id],
  );
  const visibleQuestions = questions.filter(
    question => question.groupId === selectedGroup?.id,
  );

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <View style={styles.intro}>
        <View style={[styles.introIcon, {backgroundColor: `${accent}18`}]}>
          {isPersonal ? (
            <LockKeyhole size={18} color={accent} />
          ) : (
            <Sparkles size={18} color={accent} />
          )}
        </View>
        <View style={styles.introText}>
          <Text style={styles.title}>
            {isPersonal ? '나만의 기록' : '우리의 오늘'}
          </Text>
          <Text style={styles.subtitle}>
            {isPersonal
              ? '오늘의 마음을 조용히 모아보세요.'
              : `${selectedGroup?.name ?? '친구 그룹'}의 따뜻한 조각들`}
          </Text>
        </View>
      </View>

      {!isPersonal ? (
        <View style={styles.segment}>
          {(['feed', 'questions'] as const).map(tab => (
            <Pressable
              key={tab}
              onPress={() => setFriendTab(tab)}
              style={[
                styles.segmentButton,
                friendTab === tab && styles.segmentSelected,
              ]}>
              <Text
                style={[
                  styles.segmentText,
                  friendTab === tab && {color: accent},
                ]}>
                {tab === 'feed' ? '공유 피드' : '질문 답변'}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {!isPersonal && friendTab === 'questions' ? (
        visibleQuestions.length > 0 ? (
          visibleQuestions.map(question => (
            <View key={question.id} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <HelpCircle size={18} color={accent} />
                <Text style={styles.questionAuthor}>
                  {question.asker.nickname}님의 질문
                </Text>
              </View>
              <Text style={styles.questionText}>{question.content}</Text>
              <Text style={[styles.answerCount, {color: accent}]}>
                답변 {question.answerCount}개
              </Text>
            </View>
          ))
        ) : (
          <EmptyState message="아직 등록된 질문이 없어요." />
        )
      ) : visiblePosts.length > 0 ? (
        visiblePosts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            theme={currentTheme}
            onReaction={toggleReaction}
          />
        ))
      ) : (
        <EmptyState message="첫 번째 감정 조각을 남겨보세요." />
      )}
    </ScrollView>
  );
}

function EmptyState({message}: {message: string}) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>🫧</Text>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {flex: 1},
  content: {paddingBottom: 24},
  intro: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 16,
  },
  introIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introText: {marginLeft: 11},
  title: {fontSize: 20, fontWeight: '900', color: colors.ink},
  subtitle: {marginTop: 3, color: colors.muted, fontSize: 11},
  segment: {
    marginHorizontal: 18,
    marginBottom: 16,
    padding: 4,
    flexDirection: 'row',
    borderRadius: radius.md,
    backgroundColor: '#E6ECE9',
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 12,
  },
  segmentSelected: {backgroundColor: colors.white},
  segmentText: {fontSize: 12, fontWeight: '800', color: colors.muted},
  questionCard: {
    marginHorizontal: 18,
    marginBottom: 14,
    padding: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  questionHeader: {flexDirection: 'row', alignItems: 'center', gap: 8},
  questionAuthor: {fontSize: 12, fontWeight: '800', color: colors.muted},
  questionText: {
    marginTop: 14,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '700',
    color: colors.ink,
  },
  answerCount: {fontSize: 11, fontWeight: '800', marginTop: 15},
  empty: {
    margin: 18,
    padding: 32,
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
  },
  emptyEmoji: {fontSize: 28},
  emptyText: {fontSize: 12, color: colors.muted, marginTop: 10},
});
