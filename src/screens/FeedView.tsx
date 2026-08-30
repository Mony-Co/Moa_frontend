import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Keyboard,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react-native';
import { PostCard } from '../components/PostCard';
import { EmotionImage } from '../components/EmotionImage';
import { useApp } from '../state/AppContext';
import { colors } from '../theme';
import { Post, ReactionType } from '../types';
import {
  buildCalendarDays,
  formatRangeSummary,
  periodLabels,
  PeriodType,
  PresetPeriod,
  toDateKey,
} from '../features/personal-feed/model/dateRange';
import {PersonalFeedDateGroup} from '../features/personal-feed/model/types';
import {usePersonalFeed} from '../features/personal-feed/hooks/usePersonalFeed';

export function FeedView({
  calendarOpen = false,
  onCalendarOpenChange,
}: {
  calendarOpen?: boolean;
  onCalendarOpenChange: (open: boolean) => void;
}) {
  const {
    currentTheme,
    selectedGroup,
    posts,
    questions,
    representativeEmotions,
    toggleRepresentativeEmotion,
    clearRepresentativeEmotion,
    syncRepresentativeEmotions,
    toggleReaction,
    beginPersonalPostEdit,
  } = useApp();
  const [friendTab, setFriendTab] = useState<'feed' | 'questions'>('feed');
  const [questionOpen, setQuestionOpen] = useState(false);
  const isPersonal = currentTheme === 'personal';
  const {
    deletingPost,
    draftEnd,
    draftMonth,
    draftPeriod,
    draftStart,
    draftYear,
    handleRepresentativeClear,
    handleRepresentativeSelect,
    isPersonalFeedRefreshing,
    loadPersonalFeed,
    openPostMenuId,
    personalFeedError,
    personalFeedStatus,
    personalPostGroups,
    postActionError,
    postActionPending,
    representativeActionError,
    requestPostDelete,
    refreshPersonalFeed,
    selectPreset,
    selectRangeDay,
    setDeletingPost,
    setDraftMonth,
    setDraftYear,
    setOpenPostMenuId,
    setPeriod,
    setRangeEnd,
    setRangeStart,
    deletePost,
  } = usePersonalFeed({
    enabled: isPersonal,
    calendarOpen,
    representativeEmotions,
    syncRepresentativeEmotions,
    toggleRepresentativeEmotion,
    clearRepresentativeEmotion,
  });
  const visiblePosts = useMemo(
    () =>
      posts.filter(
        post => post.groupId === selectedGroup?.id && post.type !== 'personal',
      ),
    [posts, selectedGroup?.id],
  );
  const visibleQuestions = questions.filter(
    question => question.groupId === selectedGroup?.id,
  );

  if (isPersonal) {
    return (
      <View
        style={styles.personalRoot}
        onTouchStart={() => setOpenPostMenuId(null)}
      >
        <ScrollView
          testID="personal-feed-scroll"
          style={styles.scroll}
          contentContainerStyle={[
            styles.personalContent,
            isPersonalFeedRefreshing && styles.personalContentRefreshing,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isPersonalFeedRefreshing}
              onRefresh={refreshPersonalFeed}
              tintColor={colors.personal.accent}
            />
          }
        >
          {personalFeedStatus === 'loading' ? (
            <PersonalFeedLoading />
          ) : personalFeedStatus === 'error' ? (
            <PersonalFeedLoadError
              message={personalFeedError}
              onRetry={loadPersonalFeed}
            />
          ) : personalPostGroups.length > 0 ? (
            personalPostGroups.map(group => (
              <PersonalFeedDateSection
                key={group.date}
                group={group}
                representativeEmotion={
                  representativeEmotions[group.date]?.emotion
                }
                representativePostId={
                  representativeEmotions[group.date]?.postId
                }
                onRepresentativeClear={representativePostId =>
                  handleRepresentativeClear(representativePostId, group.date)
                }
                onRepresentativeSelect={handleRepresentativeSelect}
                onReaction={toggleReaction}
                onEdit={beginPersonalPostEdit}
                onDelete={requestPostDelete}
                openPostMenuId={openPostMenuId}
                onPostMenuOpenChange={(postId, open) =>
                  setOpenPostMenuId(open ? postId : null)
                }
              />
            ))
          ) : (
            <PersonalFeedNoResults />
          )}
          {personalFeedStatus === 'ready' && personalFeedError ? (
            <Text
              accessibilityRole="alert"
              style={styles.personalFeedRefreshError}
            >
              {personalFeedError}
            </Text>
          ) : null}
          {representativeActionError ? (
            <Text style={styles.representativeActionError}>
              {representativeActionError}
            </Text>
          ) : null}
        </ScrollView>
        <Modal
          visible={deletingPost !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setDeletingPost(null)}
        >
          <View style={styles.postModalBackdrop}>
            <View style={styles.deleteModalCard}>
              <View style={styles.deleteIcon}>
                <Text style={styles.deleteIconText}>!</Text>
              </View>
              <Text style={styles.deleteModalTitle}>게시글을 삭제할까요?</Text>
              <Text style={styles.deleteModalDescription}>
                삭제한 기록은 되돌릴 수 없어요.
              </Text>
              {postActionError ? (
                <Text style={styles.postActionError}>{postActionError}</Text>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="게시글 삭제 확인"
                disabled={postActionPending}
                onPress={() => deletingPost && deletePost(deletingPost)}
                style={styles.deleteConfirmButton}
              >
                <Text style={styles.deleteConfirmText}>삭제하기</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="게시글 삭제 취소"
                onPress={() => setDeletingPost(null)}
                style={styles.deleteCancelButton}
              >
                <Text style={styles.deleteCancelText}>취소</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
        {calendarOpen ? (
          <CalendarOverlay
            period={draftPeriod}
            rangeStart={draftStart}
            rangeEnd={draftEnd}
            year={draftYear}
            month={draftMonth}
            onPeriodChange={selectPreset}
            onDayChange={selectRangeDay}
            onMonthChange={(year, month) => {
              setDraftYear(year);
              setDraftMonth(month);
            }}
            onApply={() => {
              setPeriod(draftPeriod);
              setRangeStart(draftStart);
              setRangeEnd(draftEnd ?? draftStart);
              onCalendarOpenChange(false);
            }}
            onClose={() => onCalendarOpenChange(false)}
          />
        ) : null}
      </View>
    );
  }

  return (
    <>
      <View style={styles.friendTabs}>
        <Pressable
          onPress={() => setFriendTab('feed')}
          style={[
            styles.friendTab,
            friendTab === 'feed' && styles.friendTabSelected,
          ]}
        >
          <Text
            style={[
              styles.friendTabText,
              friendTab === 'feed' && styles.friendTabTextSelected,
            ]}
          >
            공유 피드
          </Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{visiblePosts.length + 3}</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => setFriendTab('questions')}
          style={[
            styles.friendTab,
            friendTab === 'questions' && styles.friendTabSelected,
          ]}
        >
          <Text
            style={[
              styles.friendTabText,
              friendTab === 'questions' && styles.friendTabTextSelected,
            ]}
          >
            질문 답변
          </Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{visibleQuestions.length + 1}</Text>
          </View>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.friendContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.questionBanner}>
          <View style={styles.bannerCopy}>
            <Text style={styles.bannerGroup}>
              {selectedGroup?.name ?? '모아 메이트 🍃'} · 질문 던지기
            </Text>
            <Text style={styles.bannerTitle}>
              친구들의 오늘 마음이 궁금한가요? 🤔
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setQuestionOpen(true)}
            style={styles.questionButton}
          >
            <HelpCircle size={13} color={colors.white} />
            <Text style={styles.questionButtonText}>질문하기</Text>
          </Pressable>
        </View>

        {friendTab === 'questions' ? (
          visibleQuestions.length > 0 ? (
            visibleQuestions.map(question => (
              <QuestionCard key={question.id} question={question} />
            ))
          ) : (
            <EmptyState
              message="아직 등록된 질문이 없어요"
              detail="먼저 친구에게 다정한 질문을 건네보세요."
            />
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
          <EmptyState
            message="첫 번째 감정 조각을 남겨보세요"
            detail="친구들과 오늘의 마음을 가볍게 나눠보세요."
          />
        )}
      </ScrollView>

      <QuestionModal
        visible={questionOpen}
        onClose={() => setQuestionOpen(false)}
      />
    </>
  );
}

function QuestionCard({
  question,
}: {
  question: ReturnType<typeof useApp>['questions'][number];
}) {
  const [answer, setAnswer] = useState('');
  return (
    <View style={styles.questionCard}>
      <View style={styles.questionHeader}>
        <View style={styles.questionAvatar}>
          <Text style={styles.questionAvatarText}>
            {question.asker.nickname[0]}
          </Text>
        </View>
        <View style={styles.questionAuthorBlock}>
          <View style={styles.questionAuthorRow}>
            <Text style={styles.questionAuthor}>{question.asker.nickname}</Text>
            <View style={styles.qaBadge}>
              <Text style={styles.qaText}>Q&A</Text>
            </View>
          </View>
          <Text style={styles.questionDate}>6월 29일 (월)</Text>
        </View>
      </View>
      <View style={styles.questionBody}>
        <Text style={styles.questionText}>{question.content}</Text>
        <Text style={styles.questionMeta}>🎀 받는 사람 은정 · 도윤 · 지우</Text>
      </View>
      <Text style={styles.answerLabel}>답변 {question.answerCount}개</Text>
      <View style={styles.answerPreview}>
        <View style={styles.answerAvatar}>
          <Text style={styles.answerAvatarText}>지</Text>
        </View>
        <View style={styles.answerCopy}>
          <Text style={styles.answerAuthor}>지우</Text>
          <Text style={styles.answerText}>
            작은 응원 한마디와 웃는 눈으로 건네는 눈빛이면 충분해 🌿
          </Text>
        </View>
      </View>
      <View style={styles.answerInputRow}>
        <TextInput
          value={answer}
          onChangeText={setAnswer}
          placeholder="질문에 대한 답변 남기기..."
          placeholderTextColor="#B8BCB8"
          style={styles.answerInput}
        />
        <Pressable accessibilityLabel="답변 보내기" style={styles.sendButton}>
          <Send size={13} color={colors.friends.accent} />
        </Pressable>
      </View>
    </View>
  );
}

function QuestionModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [content, setContent] = useState('');
  const [targets, setTargets] = useState<string[]>(['도윤', '지우']);
  const names = ['도윤', '지우', '민서'];
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.questionSheet} onPress={() => undefined}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>❓ 친구들에게 질문 던지기</Text>
            <Pressable accessibilityLabel="질문 작성 닫기" onPress={onClose}>
              <X size={17} color={colors.muted} />
            </Pressable>
          </View>
          <Text style={styles.sheetLabel}>질문 내용</Text>
          <TextInput
            value={content}
            onChangeText={setContent}
            multiline
            maxLength={300}
            textAlignVertical="top"
            placeholder="친구들과 나누고 싶은 사소한 질문이나 생각거리를 적어보세요..."
            placeholderTextColor="#AEB3AF"
            style={styles.questionInput}
          />
          <Text style={styles.counter}>{content.length}/300</Text>
          <Text style={styles.sheetLabel}>질문을 받을 친구 선택</Text>
          <View style={styles.targetRow}>
            {names.map(name => {
              const selected = targets.includes(name);
              return (
                <Pressable
                  key={name}
                  onPress={() =>
                    setTargets(current =>
                      current.includes(name)
                        ? current.filter(item => item !== name)
                        : [...current, name],
                    )
                  }
                  style={[
                    styles.targetChip,
                    selected && styles.targetChipSelected,
                  ]}
                >
                  {selected ? <Check size={10} color={colors.white} /> : null}
                  <Text
                    style={[
                      styles.targetText,
                      selected && styles.targetTextSelected,
                    ]}
                  >
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            disabled={!content.trim() || targets.length === 0}
            style={[
              styles.sendQuestion,
              (!content.trim() || targets.length === 0) &&
                styles.sendQuestionDisabled,
            ]}
          >
            <Send size={13} color={colors.white} />
            <Text style={styles.sendQuestionText}>질문 보내기</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function CalendarOverlay({
  period,
  rangeStart,
  rangeEnd,
  year,
  month,
  onPeriodChange,
  onDayChange,
  onMonthChange,
  onApply,
  onClose,
}: {
  period: PeriodType;
  rangeStart: string;
  rangeEnd: string | null;
  year: number;
  month: number;
  onPeriodChange: (period: PresetPeriod) => void;
  onDayChange: (day: string) => void;
  onMonthChange: (year: number, month: number) => void;
  onApply: () => void;
  onClose: () => void;
}) {
  const calendarDays = buildCalendarDays(year, month);
  const [isMonthEditing, setIsMonthEditing] = useState(false);
  const [yearInput, setYearInput] = useState(String(year));
  const [monthInput, setMonthInput] = useState(String(month));
  const [openSelector, setOpenSelector] = useState<'year' | 'month' | null>(
    null,
  );
  const yearInputRef = useRef<TextInput>(null);
  const selectableYears = Array.from({ length: 11 }, (_, index) =>
    Math.max(1, year - 5 + index),
  );

  useEffect(() => {
    setYearInput(String(year));
    setMonthInput(String(month));
  }, [month, year]);

  const moveMonth = (offset: number) => {
    const nextDate = new Date(year, month - 1 + offset, 1);
    onMonthChange(nextDate.getFullYear(), nextDate.getMonth() + 1);
  };

  const applyYearInput = () => {
    const nextYear = Number(yearInput);
    if (/^\d{4}$/.test(yearInput) && nextYear >= 1 && nextYear <= 9999) {
      onMonthChange(nextYear, month);
      return;
    }
    setYearInput(String(year));
  };

  const applyMonthInput = () => {
    const nextMonth = Number(monthInput);
    if (/^\d{1,2}$/.test(monthInput) && nextMonth >= 1 && nextMonth <= 12) {
      onMonthChange(year, nextMonth);
      return;
    }
    setMonthInput(String(month));
  };

  const beginMonthEditing = () => {
    setYearInput(String(year));
    setMonthInput(String(month));
    setIsMonthEditing(true);
    requestAnimationFrame(() => yearInputRef.current?.focus());
  };

  const selectFromList = (value: number) => {
    if (openSelector === 'year') {
      onMonthChange(value, month);
    }
    if (openSelector === 'month') {
      onMonthChange(year, value);
    }
    setOpenSelector(null);
  };

  return (
    <View style={styles.calendarOverlay}>
      <Pressable
        accessibilityLabel="조회 기간 선택 영역 닫기"
        style={styles.calendarDismiss}
        onPress={onClose}
      />
      <View style={styles.calendarCard}>
        <View style={styles.calendarTitleRow}>
          <CalendarDays size={15} color={colors.personal.accent} />
          <Text style={styles.calendarTitle}>조회 기간 선택</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="조회 기간 선택 닫기"
            onPress={onClose}
            hitSlop={6}
            style={styles.calendarCloseButton}
          >
            <X size={16} color={colors.muted} />
          </Pressable>
        </View>
        <View style={styles.periodTabs}>
          {(Object.keys(periodLabels) as PresetPeriod[]).map(item => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: period === item }}
              onPress={() => onPeriodChange(item)}
              style={[
                styles.periodTab,
                period === item && styles.periodSelected,
              ]}
            >
              <Text
                style={[
                  styles.periodText,
                  period === item && styles.periodTextSelected,
                ]}
              >
                {periodLabels[item]}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.monthHeader}>
          <Pressable
            accessibilityLabel="이전 달"
            onPress={() => moveMonth(-1)}
            style={styles.monthButton}
          >
            <ChevronLeft size={13} color={colors.muted} />
          </Pressable>
          {isMonthEditing ? (
            <View style={styles.monthEditor}>
              <TextInput
                ref={yearInputRef}
                accessibilityLabel="조회 연도 입력"
                value={yearInput}
                onChangeText={setYearInput}
                onBlur={applyYearInput}
                keyboardType="number-pad"
                maxLength={4}
                selectTextOnFocus
                style={styles.yearInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="조회 연도 선택 목록 열기"
                onPress={() => {
                  Keyboard.dismiss();
                  setOpenSelector(current =>
                    current === 'year' ? null : 'year',
                  );
                }}
                hitSlop={5}
                style={styles.selectorButton}
              >
                <ChevronDown size={10} color={colors.muted} />
              </Pressable>
              <Text style={styles.monthUnit}>년</Text>
              <TextInput
                accessibilityLabel="조회 월 입력"
                value={monthInput}
                onChangeText={setMonthInput}
                onBlur={applyMonthInput}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
                style={styles.monthInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="조회 월 선택 목록 열기"
                onPress={() => {
                  Keyboard.dismiss();
                  setOpenSelector(current =>
                    current === 'month' ? null : 'month',
                  );
                }}
                hitSlop={5}
                style={styles.selectorButton}
              >
                <ChevronDown size={10} color={colors.muted} />
              </Pressable>
              <Text style={styles.monthUnit}>월</Text>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="연월 수정"
              onPress={beginMonthEditing}
              hitSlop={8}
            >
              <Text style={styles.monthText}>
                {year}년 {month}월
              </Text>
            </Pressable>
          )}
          <Pressable
            accessibilityLabel="다음 달"
            onPress={() => moveMonth(1)}
            style={styles.monthButton}
          >
            <ChevronRight size={13} color={colors.muted} />
          </Pressable>
        </View>
        {openSelector ? (
          <View
            testID={`조회 ${openSelector === 'year' ? '연도' : '월'} 선택 목록`}
            style={[
              styles.selectorPanel,
              openSelector === 'year'
                ? styles.yearSelectorPanel
                : styles.monthSelectorPanel,
            ]}
          >
            <ScrollView
              nestedScrollEnabled
              showsVerticalScrollIndicator
              contentContainerStyle={styles.selectorOptions}
            >
              {(openSelector === 'year'
                ? selectableYears
                : Array.from({ length: 12 }, (_, index) => index + 1)
              ).map(value => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityLabel={`${value}${
                    openSelector === 'year' ? '년' : '월'
                  } 선택`}
                  onPress={() => selectFromList(value)}
                  style={[
                    styles.selectorOption,
                    value === (openSelector === 'year' ? year : month) &&
                      styles.selectorOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.selectorOptionText,
                      value === (openSelector === 'year' ? year : month) &&
                        styles.selectorOptionTextSelected,
                    ]}
                  >
                    {value}
                    {openSelector === 'year' ? '년' : '월'}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}
        <View style={styles.weekRow}>
          {['일', '월', '화', '수', '목', '금', '토'].map((day, index) => (
            <Text
              key={day}
              style={[
                styles.weekText,
                index === 0 && styles.calendarSunday,
                index === 6 && styles.calendarSaturday,
              ]}
            >
              {day}
            </Text>
          ))}
        </View>
        <View style={styles.calendarGrid}>
          {calendarDays.map((day, index) => {
            const dateKey = day ? toDateKey(year, month, Number(day)) : '';
            const effectiveEnd = rangeEnd ?? rangeStart;
            const isInRange =
              Boolean(dateKey) &&
              dateKey >= rangeStart &&
              dateKey <= effectiveEnd;
            const isRangeStart = dateKey === rangeStart;
            const isRangeEnd = dateKey === effectiveEnd;
            const isRangeEdge = isRangeStart || isRangeEnd;
            const isSingleDayRange = isRangeStart && isRangeEnd;
            const isWeekStart = index % 7 === 0;
            const isWeekEnd = index % 7 === 6;
            return (
              <Pressable
                key={`${day}-${index}`}
                disabled={!day}
                accessibilityRole={day ? 'button' : undefined}
                accessibilityLabel={day ? `${month}월 ${day}일` : undefined}
                accessibilityState={day ? { selected: isInRange } : undefined}
                onPress={() => onDayChange(day)}
                style={styles.calendarCell}
              >
                {isInRange && !isSingleDayRange ? (
                  <View
                    testID={`date-range-track-${dateKey}`}
                    style={[
                      styles.rangeTrack,
                      (isRangeStart || isWeekStart) && styles.rangeTrackStart,
                      (isRangeEnd || isWeekEnd) && styles.rangeTrackEnd,
                      isRangeStart && styles.rangeTrackFromMiddle,
                      isRangeEnd && styles.rangeTrackToMiddle,
                    ]}
                  />
                ) : null}
                <View
                  style={[styles.rangeDay, isRangeEdge && styles.rangeEdge]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      index % 7 === 0 && styles.calendarSunday,
                      index % 7 === 6 && styles.calendarSaturday,
                      isInRange && styles.rangeDayText,
                      isRangeEdge && styles.rangeEdgeText,
                    ]}
                  >
                    {day}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        <Pressable onPress={onApply} style={styles.applyButton}>
          <Check size={13} color={colors.white} />
          <Text style={styles.applyText}>적용하기</Text>
        </Pressable>
      </View>
    </View>
  );
}

function PersonalFeedDateSection({
  group,
  representativeEmotion,
  representativePostId,
  onRepresentativeClear,
  onRepresentativeSelect,
  onReaction,
  onEdit,
  onDelete,
  openPostMenuId,
  onPostMenuOpenChange,
}: {
  group: PersonalFeedDateGroup;
  representativeEmotion?: Post['emotion'];
  representativePostId?: string;
  onRepresentativeClear: (postId: string) => void;
  onRepresentativeSelect: (post: Post) => void;
  onReaction: (postId: string, reaction: ReactionType) => void;
  onEdit: (post: Post) => void;
  onDelete: (post: Post) => void;
  openPostMenuId: string | null;
  onPostMenuOpenChange: (postId: string, open: boolean) => void;
}) {
  const emotions = Array.from(new Set(group.posts.map(post => post.emotion)));

  const handleRepresentativeEmotionPress = (emotion: Post['emotion']) => {
    if (representativeEmotion === emotion) {
      if (representativePostId) {
        onRepresentativeClear(representativePostId);
      }
      return;
    }

    const latestPost = group.posts.reduce<Post | null>((latest, post) => {
      if (post.emotion !== emotion) {
        return latest;
      }
      if (!latest || post.createdAt > latest.createdAt) {
        return post;
      }
      return latest;
    }, null);

    if (latestPost) {
      onRepresentativeSelect(latestPost);
    }
  };

  return (
    <View testID="personal-date-section">
      <View style={styles.dateStrip}>
        <View style={styles.dateLeft}>
          <CalendarDays size={18} color={colors.personal.accent} />
          <Text
            testID={`personal-date-summary-${group.date}`}
            style={styles.dateSummary}
          >
            {formatRangeSummary(group.date, group.date)}
          </Text>
        </View>
        <View style={styles.representativeHint}>
          <Text style={styles.representativeHintText}>
            오늘의 대표 감정 지정
          </Text>
          {emotions.map(emotion => {
            const isSelected = representativeEmotion === emotion;
            return (
              <Pressable
                key={emotion}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${formatRangeSummary(
                  group.date,
                  group.date,
                )} ${emotion} 대표 감정 ${isSelected ? '해제' : '지정'}`}
                testID={`representative-emotion-button-${group.date}-${emotion}`}
                onPress={() => handleRepresentativeEmotionPress(emotion)}
                style={[
                  styles.representativeEmotionButton,
                  isSelected && styles.selectedRepresentativeEmotion,
              ]}
              >
                {isSelected ? (
                  <Text
                    pointerEvents="none"
                    testID={`representative-emotion-crown-${group.date}-${emotion}`}
                    style={styles.representativeEmotionCrown}
                  >
                    👑
                  </Text>
                ) : null}
                <EmotionImage emotion={emotion} size={24} />
              </Pressable>
            );
          })}
        </View>
      </View>
      {group.posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          theme="personal"
          onReaction={onReaction}
          isRepresentative={representativePostId === post.id}
          onRepresentativeSelect={() => onRepresentativeSelect(post)}
          onEdit={() => onEdit(post)}
          onDelete={() => onDelete(post)}
          menuOpen={openPostMenuId === post.id}
          onMenuOpenChange={open => onPostMenuOpenChange(post.id, open)}
        />
      ))}
    </View>
  );
}

function EmptyState({ message, detail }: { message: string; detail: string }) {
  return (
    <View style={styles.empty}>
      <Sparkles size={24} color={colors.muted} />
      <Text style={styles.emptyText}>{message}</Text>
      <Text style={styles.emptyDetail}>{detail}</Text>
    </View>
  );
}

function PersonalFeedLoading() {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>개인 기록을 불러오는 중이에요</Text>
    </View>
  );
}

function PersonalFeedNoResults() {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>
        해당 날짜에 작성된 감정 조각이 없어요
      </Text>
    </View>
  );
}

function PersonalFeedLoadError({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>개인 기록을 불러오지 못했어요</Text>
      <Text style={styles.emptyDetail}>
        {message ?? '네트워크 연결을 확인한 뒤 다시 시도해주세요.'}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="개인 피드 다시 불러오기"
        onPress={onRetry}
        style={styles.retryButton}
      >
        <Text style={styles.retryButtonText}>다시 시도</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  postModalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  postModalCard: {
    padding: 18,
    borderRadius: 14,
    backgroundColor: colors.white,
  },
  postModalTitle: { fontSize: 17, fontWeight: '900', color: colors.ink },
  postEditInput: {
    minHeight: 120,
    marginTop: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    textAlignVertical: 'top',
    color: colors.ink,
  },
  postActionError: { marginTop: 8, fontSize: 11, color: '#DC5A68' },
  postModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 14,
  },
  postModalCancel: { paddingHorizontal: 14, paddingVertical: 9 },
  postModalSave: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 7,
    backgroundColor: colors.personal.accent,
  },
  postModalSaveText: { fontWeight: '800', color: colors.white },
  deleteModalCard: {
    alignItems: 'center',
    padding: 22,
    borderRadius: 18,
    backgroundColor: colors.white,
  },
  deleteIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    backgroundColor: '#FFF0F2',
  },
  deleteIconText: { fontSize: 21, fontWeight: '900', color: '#DC5A68' },
  deleteModalTitle: {
    marginTop: 13,
    fontSize: 17,
    fontWeight: '900',
    color: colors.ink,
  },
  deleteModalDescription: { marginTop: 7, fontSize: 13, color: colors.muted },
  deleteConfirmButton: {
    alignSelf: 'stretch',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.personal.accent,
  },
  deleteConfirmText: { fontSize: 14, fontWeight: '900', color: colors.white },
  deleteCancelButton: {
    alignSelf: 'stretch',
    alignItems: 'center',
    marginTop: 5,
    paddingVertical: 10,
  },
  deleteCancelText: { fontSize: 14, fontWeight: '800', color: colors.muted },
  personalRoot: { flex: 1 },
  scroll: { flex: 1 },
  personalContent: { paddingTop: 14, paddingBottom: 28 },
  personalContentRefreshing: { paddingTop: 56 },
  friendContent: { paddingTop: 12, paddingBottom: 24 },
  dateStrip: {
    minHeight: 54,
    marginHorizontal: 10,
    marginBottom: 22,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.62)',
  },
  dateLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateSummary: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '700',
    color: colors.body,
  },
  representativeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 22,
    backgroundColor: colors.white,
  },
  representativeHintText: { fontSize: 12, color: colors.muted },
  representativeEmotionButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 12,
  },
  selectedRepresentativeEmotion: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F5C649',
    borderRadius: 12,
    backgroundColor: '#FFF9E8',
  },
  representativeEmotionCrown: {
    position: 'absolute',
    top: -8,
    zIndex: 1,
    fontSize: 13,
    lineHeight: 14,
  },
  friendTabs: {
    height: 43,
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#DCEBDA',
  },
  friendTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderBottomWidth: 1.5,
    borderBottomColor: 'transparent',
  },
  friendTabSelected: { borderBottomColor: colors.friends.accent },
  friendTabText: { fontSize: 12, fontWeight: '800', color: '#9EA5A1' },
  friendTabTextSelected: { color: colors.friends.accent },
  countBadge: {
    minWidth: 18,
    height: 14,
    paddingHorizontal: 4,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.friends.soft,
  },
  countText: { fontSize: 9, fontWeight: '800', color: colors.friends.accent },
  questionBanner: {
    minHeight: 64,
    marginHorizontal: 14,
    marginBottom: 11,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8E9D4',
    borderRadius: 12,
    backgroundColor: '#F8FCF6',
  },
  bannerCopy: { flex: 1 },
  bannerGroup: { fontSize: 9, color: '#97A69F' },
  bannerTitle: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '900',
    color: colors.ink,
  },
  questionButton: {
    height: 34,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 8,
    backgroundColor: colors.friends.accent,
  },
  questionButtonText: { fontSize: 10, fontWeight: '900', color: colors.white },
  questionCard: {
    marginHorizontal: 14,
    marginBottom: 12,
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E4EFE1',
    backgroundColor: colors.white,
  },
  questionHeader: { flexDirection: 'row', alignItems: 'center' },
  questionAvatar: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: colors.friends.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionAvatarText: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.friends.accent,
  },
  questionAuthorBlock: { marginLeft: 7 },
  questionAuthorRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  questionAuthor: { fontSize: 11, fontWeight: '900', color: colors.ink },
  qaBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#FFE9EE',
  },
  qaText: { fontSize: 8, fontWeight: '900', color: '#E36C83' },
  questionDate: { fontSize: 8, color: colors.muted, marginTop: 2 },
  questionBody: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#FCFEFB',
    borderWidth: 1,
    borderColor: '#E5F0E2',
  },
  questionText: { fontSize: 11, lineHeight: 15, color: colors.ink },
  questionMeta: { marginTop: 7, fontSize: 8, color: '#A4A6A2' },
  answerLabel: {
    marginTop: 10,
    fontSize: 9,
    fontWeight: '800',
    color: colors.muted,
  },
  answerPreview: {
    marginTop: 8,
    padding: 11,
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E4EFE1',
    backgroundColor: colors.white,
  },
  answerAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#197A8B',
  },
  answerAvatarText: { fontSize: 10, color: colors.white, fontWeight: '900' },
  answerCopy: { flex: 1, marginLeft: 7 },
  answerAuthor: { fontSize: 9, fontWeight: '900', color: colors.ink },
  answerText: { marginTop: 3, fontSize: 9, lineHeight: 12, color: '#646A66' },
  answerInputRow: {
    height: 36,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8ECE8',
    borderRadius: 9,
  },
  answerInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 10,
    color: colors.ink,
  },
  sendButton: {
    width: 38,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 13,
    backgroundColor: 'rgba(25,31,28,0.48)',
  },
  questionSheet: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.white,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: { fontSize: 14, fontWeight: '900', color: colors.ink },
  sheetLabel: {
    marginTop: 15,
    marginBottom: 7,
    fontSize: 10,
    fontWeight: '800',
    color: colors.muted,
  },
  questionInput: {
    minHeight: 100,
    padding: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E6EAE6',
    fontSize: 11,
    lineHeight: 15,
    color: colors.ink,
  },
  counter: {
    marginTop: 4,
    textAlign: 'right',
    fontSize: 8,
    color: colors.muted,
  },
  targetRow: { flexDirection: 'row', gap: 7 },
  targetChip: {
    height: 27,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 14,
    backgroundColor: '#F0F3F0',
  },
  targetChipSelected: { backgroundColor: colors.friends.accent },
  targetText: { fontSize: 10, fontWeight: '800', color: colors.muted },
  targetTextSelected: { color: colors.white },
  sendQuestion: {
    height: 38,
    marginTop: 15,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.friends.accent,
  },
  sendQuestionDisabled: { backgroundColor: '#E9EBE8' },
  sendQuestionText: { fontSize: 11, fontWeight: '900', color: colors.white },
  calendarOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 30,
    elevation: 30,
  },
  calendarDismiss: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'transparent',
  },
  calendarCard: {
    position: 'absolute',
    top: 7,
    left: 22,
    right: 22,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#52534F',
    backgroundColor: colors.white,
    shadowColor: '#302F2C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 12,
  },
  calendarTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  calendarTitle: { fontSize: 13, fontWeight: '900', color: colors.ink },
  calendarCloseButton: {
    width: 24,
    height: 24,
    marginLeft: 'auto',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  periodTabs: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 5,
  },
  periodTab: {
    flex: 1,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    backgroundColor: '#F4F4F2',
  },
  periodSelected: { backgroundColor: '#E9E9E7' },
  periodText: { fontSize: 9, fontWeight: '700', color: colors.muted },
  periodTextSelected: { color: colors.ink, fontWeight: '800' },
  monthHeader: {
    height: 36,
    marginTop: 9,
    paddingHorizontal: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 8,
    backgroundColor: '#F7F7F5',
  },
  monthButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthText: { fontSize: 11, fontWeight: '900', color: colors.ink },
  monthEditor: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  yearInput: {
    width: 28,
    padding: 0,
    fontSize: 11,
    fontWeight: '900',
    color: colors.ink,
    textAlign: 'center',
  },
  monthInput: {
    width: 16,
    padding: 0,
    fontSize: 11,
    fontWeight: '900',
    color: colors.ink,
    textAlign: 'center',
  },
  selectorButton: {
    width: 10,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthUnit: { fontSize: 11, fontWeight: '900', color: colors.ink },
  selectorPanel: {
    position: 'absolute',
    top: 116,
    zIndex: 10,
    elevation: 10,
    width: 52,
    maxHeight: 112,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#AEB3AF',
    borderRadius: 3,
    backgroundColor: colors.white,
    shadowColor: '#302F2C',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 5,
  },
  yearSelectorPanel: { left: '31%' },
  monthSelectorPanel: { left: '52%' },
  selectorOptions: { paddingVertical: 1 },
  selectorOption: {
    height: 21,
    paddingHorizontal: 5,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  selectorOptionSelected: { backgroundColor: '#FFF0E7' },
  selectorOptionText: { fontSize: 10, fontWeight: '700', color: colors.muted },
  selectorOptionTextSelected: {
    color: colors.personal.accent,
    fontWeight: '900',
  },
  weekRow: { marginTop: 9, flexDirection: 'row' },
  weekText: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: 8,
    color: colors.muted,
  },
  calendarGrid: { marginTop: 6, flexDirection: 'row', flexWrap: 'wrap' },
  calendarCell: {
    width: '14.285%',
    height: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rangeTrack: {
    position: 'absolute',
    top: 4,
    right: 0,
    bottom: 4,
    left: 0,
    backgroundColor: '#FFF0E7',
  },
  rangeTrackStart: {
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  rangeTrackEnd: {
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  rangeTrackFromMiddle: { left: '50%' },
  rangeTrackToMiddle: { right: '50%' },
  rangeDay: {
    width: 31,
    height: 31,
    zIndex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rangeEdge: {
    backgroundColor: colors.personal.accent,
  },
  dayText: { fontSize: 8, color: '#777873' },
  calendarSunday: { color: '#F06C88' },
  calendarSaturday: { color: '#4CA9CE' },
  rangeDayText: { color: colors.personal.accent, fontWeight: '800' },
  rangeEdgeText: { color: colors.white, fontWeight: '900' },
  applyButton: {
    height: 39,
    marginTop: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: colors.personal.accent,
  },
  applyText: { fontSize: 11, fontWeight: '900', color: colors.white },
  empty: {
    margin: 13,
    minHeight: 260,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.38)',
  },
  emptyText: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: '900',
    color: '#595D59',
  },
  emptyDetail: { marginTop: 6, fontSize: 9, color: colors.muted },
  retryButton: {
    height: 31,
    marginTop: 13,
    paddingHorizontal: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.personal.accent,
  },
  retryButtonText: { fontSize: 10, fontWeight: '900', color: colors.white },
  personalFeedRefreshError: {
    marginHorizontal: 16,
    marginTop: 2,
    fontSize: 11,
    textAlign: 'center',
    color: '#DC5A68',
  },
  representativeActionError: {
    marginHorizontal: 16,
    marginTop: 2,
    fontSize: 11,
    textAlign: 'center',
    color: '#DC5A68',
  },
});
