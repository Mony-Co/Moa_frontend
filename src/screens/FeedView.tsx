import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BackHandler,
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
  Crown,
  HelpCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react-native';
import { PostCard } from '../components/PostCard';
import { EmotionImage } from '../components/EmotionImage';
import { EMOTIONS } from '../data/emotions';
import { useApp } from '../state/AppContext';
import { colors } from '../theme';
import { Post, ReactionType, User } from '../types';
import {
  buildCalendarDays,
  formatRangeSummary,
  matchesDateRange,
  periodLabels,
  PeriodType,
  PresetPeriod,
  toDateKey,
} from '../features/personal-feed/model/dateRange';
import {PersonalFeedDateGroup} from '../features/personal-feed/model/types';
import {usePersonalFeed} from '../features/personal-feed/hooks/usePersonalFeed';
import {useFriendFeedDateRange} from '../features/friend-feed/hooks/useFriendFeedDateRange';
import {useFriendGroupFeed} from '../features/friend-feed/hooks/useFriendGroupFeed';
import {FriendPostDetail} from '../features/friend-feed/components/FriendPostDetail';
import {useFriendQuestions} from '../features/friend-feed/hooks/useFriendQuestions';
import {FriendQuestionCard} from '../features/friend-feed/components/FriendQuestionCard';
import {countQuestionsForRecipient} from '../features/friend-feed/model/questionCount';
import {canManageFriendPost} from '../features/friend-feed/model/postPermissions';

export function FeedView({
  calendarOpen = false,
  onCalendarOpenChange,
  onDetailOpenChange,
}: {
  calendarOpen?: boolean;
  onCalendarOpenChange: (open: boolean) => void;
  onDetailOpenChange?: (open: boolean) => void;
}) {
  const {
    user,
    currentTheme,
    selectedGroup,
    representativeEmotions,
    toggleRepresentativeEmotion,
    clearRepresentativeEmotion,
    syncRepresentativeEmotions,
    toggleReaction,
    beginPersonalPostEdit,
    beginFriendPostEdit,
  } = useApp();
  const [friendTab, setFriendTab] = useState<'feed' | 'questions'>('feed');
  const [questionOpen, setQuestionOpen] = useState(false);
  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  useEffect(() => setCommentPostId(null), [selectedGroup?.id]);
  const [openFriendPostMenuId, setOpenFriendPostMenuId] = useState<string | null>(
    null,
  );
  const [openReactionPickerPostId, setOpenReactionPickerPostId] = useState<string | null>(null);
  const isPersonal = currentTheme === 'personal';
  const friendDateRange = useFriendFeedDateRange({
    calendarOpen: !isPersonal && calendarOpen,
  });
  const {
    posts: friendPosts,
    status: friendFeedStatus,
    error: friendFeedError,
    refresh: refreshFriendFeed,
    refreshByPull: refreshFriendFeedByPull,
    isRefreshing: isFriendFeedRefreshing,
    deletingPost: deletingFriendPost,
    deleteError: friendDeleteError,
    isDeleting: isDeletingFriendPost,
    reactionError,
    reactionPendingPostId,
    selectReaction: selectFriendReaction,
    updateCommentCount,
    requestDelete: requestFriendPostDelete,
    cancelDelete: cancelFriendPostDelete,
    confirmDelete: confirmFriendPostDelete,
  } = useFriendGroupFeed(isPersonal ? undefined : selectedGroup?.id, user?.id);
  const {
    questions,
    status: questionStatus,
    error: questionError,
    refresh: refreshQuestions,
    create: createQuestion,
  } = useFriendQuestions(isPersonal ? undefined : selectedGroup?.id, user?.id);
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
      friendPosts.filter(
        post =>
          post.type !== 'personal' &&
          post.groupId === selectedGroup?.id &&
          matchesDateRange(
            post.recordDate ?? post.createdAt,
            friendDateRange.rangeStart,
            friendDateRange.rangeEnd,
          ),
      ),
    [
      friendDateRange.rangeEnd,
      friendDateRange.rangeStart,
      friendPosts,
      selectedGroup?.id,
    ],
  );
  const groupQuestions = questions.filter(
    question => question.groupId === selectedGroup?.id,
  );
  const visibleQuestions = groupQuestions.filter(
    question =>
      matchesDateRange(
        question.createdAt,
        friendDateRange.rangeStart,
        friendDateRange.rangeEnd,
      ),
  );
  const commentPost = visiblePosts.find(post => post.id === commentPostId);
  const detailOpen = Boolean(commentPost && user) && !isPersonal;
  useEffect(() => {
    if (!detailOpen) { return; }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setCommentPostId(null);
      return true;
    });
    return () => subscription.remove();
  }, [detailOpen]);
  useEffect(() => {
    onDetailOpenChange?.(detailOpen);
    return () => onDetailOpenChange?.(false);
  }, [detailOpen, onDetailOpenChange]);
  const handleCommentCountChange = useCallback((count: number) => {
    if (commentPostId) {
      updateCommentCount(commentPostId, count);
    }
  }, [commentPostId, updateCommentCount]);
  const questionCount = countQuestionsForRecipient(
    visibleQuestions,
    selectedGroup?.id,
    user?.id,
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
            accentColor={colors.personal.accent}
            cardTopOffset={67}
            isFriendTheme={false}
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

  if (!selectedGroup) {
    return (
      <EmptyState
        message="참여 중인 그룹이 없어요. 그룹 탭에서 새로운 그룹을 만들거나 초대코드를 입력해보세요."
      />
    );
  }

  if (commentPost && user) {
    return (
      <FriendPostDetail
        key={`${selectedGroup.id}:${commentPost.id}`}
        groupId={selectedGroup.id}
        post={commentPost}
        userId={user.id}
        onBack={() => setCommentPostId(null)}
        onCountChange={handleCommentCountChange}
        onReaction={selectFriendReaction}
        reactionPending={reactionPendingPostId !== null}
      />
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
          {questionCount > 0 ? (
            <View testID="question-count-badge" style={styles.countBadge}>
              <Text style={styles.countText}>{questionCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ScrollView
        testID="friend-feed-scroll"
        style={[styles.scroll, styles.friendScroll]}
        contentContainerStyle={[
          styles.friendContent,
          isFriendFeedRefreshing && styles.friendContentRefreshing,
        ]}
        showsVerticalScrollIndicator={false}
        onTouchStart={() => {
          setOpenFriendPostMenuId(null);
          setOpenReactionPickerPostId(null);
        }}
        refreshControl={
          <RefreshControl
            refreshing={isFriendFeedRefreshing}
            onRefresh={async () => {
              await Promise.all([refreshFriendFeedByPull(), refreshQuestions()]);
            }}
            tintColor={colors.friends.accent}
          />
        }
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
            <HelpCircle size={15} color={colors.white} />
            <Text style={styles.questionButtonText}>질문하기</Text>
          </Pressable>
        </View>

        {friendTab === 'questions' && questionStatus === 'loading' ? (
          <FriendFeedLoading />
        ) : friendTab === 'questions' && questionStatus === 'error' ? (
          <FriendFeedLoadError message={questionError} onRetry={refreshQuestions} />
        ) : friendTab === 'feed' && friendFeedStatus === 'loading' ? (
          <FriendFeedLoading />
        ) : friendTab === 'feed' && friendFeedStatus === 'error' ? (
          <FriendFeedLoadError
            message={friendFeedError}
            onRetry={refreshFriendFeed}
          />
        ) : friendTab === 'questions' ? (
          visibleQuestions.length > 0 ? (
            visibleQuestions.map(question => (
              <FriendQuestionCard key={question.id} question={question} currentUserId={user?.id ?? ''} onRefresh={refreshQuestions} />
            ))
          ) : (
            <EmptyState
              message={groupQuestions.length > 0 ? '선택한 기간에 질문이 없어요' : '아직 등록된 질문이 없어요'}
              detail={groupQuestions.length > 0 ? '다른 조회 기간을 선택해보세요.' : '먼저 친구에게 다정한 질문을 건네보세요.'}
            />
          )
        ) : visiblePosts.length > 0 ? (
          visiblePosts.map(post => {
            const canManage = canManageFriendPost(
              post,
              selectedGroup.id,
              user?.id,
            );
            return (
              <PostCard
                key={post.id}
                post={post}
                theme={currentTheme}
                onReaction={selectFriendReaction}
                reactionPickerOpen={openReactionPickerPostId === post.id}
                onReactionPickerOpenChange={open =>
                  setOpenReactionPickerPostId(open ? post.id : null)
                }
                onComment={user ? () => setCommentPostId(post.id) : undefined}
                reactionPending={reactionPendingPostId !== null}
                onEdit={canManage ? () => beginFriendPostEdit(post) : undefined}
                onDelete={
                  canManage ? () => requestFriendPostDelete(post) : undefined
                }
                menuOpen={openFriendPostMenuId === post.id}
                onMenuOpenChange={open =>
                  setOpenFriendPostMenuId(open ? post.id : null)
                }
              />
            );
          })
        ) : (
          <EmptyState
            message="첫 번째 감정 조각을 남겨보세요"
            detail="친구들과 오늘의 마음을 가볍게 나눠보세요."
          />
        )}
        {friendFeedStatus === 'ready' && friendFeedError ? (
          <Text accessibilityRole="alert" style={styles.friendFeedRefreshError}>
            {friendFeedError}
          </Text>
        ) : null}
        {reactionError ? (
          <Text accessibilityRole="alert" style={styles.friendFeedRefreshError}>
            {reactionError}
          </Text>
        ) : null}
      </ScrollView>

      <QuestionModal
        visible={questionOpen}
        groupId={selectedGroup.id}
        recipients={user ? selectedGroup.members.filter(member => member.id !== user.id) : []}
        onClose={() => setQuestionOpen(false)}
        onSubmit={async (content, recipientIds) => {
          await createQuestion(content, recipientIds);
          setFriendTab('questions');
        }}
      />
      <Modal
        visible={deletingFriendPost !== null}
        transparent
        animationType="fade"
        onRequestClose={cancelFriendPostDelete}
      >
        <View style={styles.postModalBackdrop}>
          <View style={styles.deleteModalCard}>
            <View style={styles.deleteIcon}>
              <Text style={styles.deleteIconText}>!</Text>
            </View>
            <Text style={styles.deleteModalTitle}>게시글을 삭제할까요?</Text>
            <Text style={styles.deleteModalDescription}>
              삭제한 글은 되돌릴 수 없어요.
            </Text>
            {friendDeleteError ? (
              <Text accessibilityRole="alert" style={styles.postActionError}>
                {friendDeleteError}
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="친구 게시글 삭제 확인"
              disabled={isDeletingFriendPost}
              onPress={confirmFriendPostDelete}
              style={styles.deleteConfirmButton}
            >
              <Text style={styles.deleteConfirmText}>
                {isDeletingFriendPost ? '삭제 중...' : '삭제하기'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="친구 게시글 삭제 취소"
              disabled={isDeletingFriendPost}
              onPress={cancelFriendPostDelete}
              style={styles.deleteCancelButton}
            >
              <Text style={styles.deleteCancelText}>취소</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      {calendarOpen ? (
        <CalendarOverlay
          accentColor={colors.friends.accent}
          cardTopOffset={63}
          isFriendTheme
          period={friendDateRange.draftPeriod}
          rangeStart={friendDateRange.draftStart}
          rangeEnd={friendDateRange.draftEnd}
          year={friendDateRange.draftYear}
          month={friendDateRange.draftMonth}
          onPeriodChange={friendDateRange.selectPreset}
          onDayChange={friendDateRange.selectRangeDay}
          onMonthChange={(year, month) => {
            friendDateRange.setDraftYear(year);
            friendDateRange.setDraftMonth(month);
          }}
          onApply={() => {
            friendDateRange.applyDateRange();
            onCalendarOpenChange(false);
          }}
          onClose={() => onCalendarOpenChange(false)}
        />
      ) : null}
    </>
  );
}

function QuestionModal({
  visible,
  groupId,
  recipients,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  groupId: string;
  recipients: User[];
  onClose: () => void;
  onSubmit: (content: string, recipientIds: string[]) => Promise<void>;
}) {
  const [content, setContent] = useState('');
  const [targets, setTargets] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const selectedTargets = recipients.filter(recipient => targets.includes(recipient.id));
  const allTargetsSelected = recipients.length > 0 && selectedTargets.length === recipients.length;

  useEffect(() => {
    if (visible) {
      setTargets([]);
      setSubmitError(null);
    }
  }, [groupId, visible]);

  useEffect(() => {
    setContent('');
  }, [groupId]);

  const close = () => {
    if (!submittingRef.current) {
      onClose();
    }
  };

  const submit = async () => {
    if (submittingRef.current || !content.trim() || selectedTargets.length === 0) {
      return;
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(content.trim(), selectedTargets.map(recipient => recipient.id));
      setContent('');
      setTargets([]);
      onClose();
    } catch (requestError) {
      setSubmitError(requestError instanceof Error ? requestError.message : '질문을 보내지 못했어요.');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <Pressable style={styles.modalBackdrop} onPress={close}>
        <Pressable style={styles.questionSheet} onPress={() => undefined}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>❓ 친구들에게 질문 던지기</Text>
            <Pressable accessibilityLabel="질문 작성 닫기" onPress={close}>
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
          <View style={styles.targetHeading}>
            <Text style={[styles.sheetLabel, styles.targetHeadingLabel]}>질문을 받을 친구 선택</Text>
            {recipients.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={allTargetsSelected ? '모두 선택 해제' : '모두 선택'}
                onPress={() => setTargets(allTargetsSelected ? [] : recipients.map(recipient => recipient.id))}
                style={styles.selectAllTargets}
              >
                <Text style={styles.selectAllTargetsText}>{allTargetsSelected ? '선택 해제' : '모두 선택'}</Text>
              </Pressable>
            ) : null}
          </View>
          <View style={styles.targetRow}>
            {recipients.map(recipient => {
              const selected = targets.includes(recipient.id);
              return (
                <Pressable
                  key={recipient.id}
                  onPress={() =>
                    setTargets(current =>
                      current.includes(recipient.id)
                        ? current.filter(item => item !== recipient.id)
                        : [...current, recipient.id],
                    )
                  }
                  accessibilityLabel={`${recipient.nickname} 선택`}
                  accessibilityState={{selected}}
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
                    {recipient.nickname}
                  </Text>
                </Pressable>
              );
            })}
            {recipients.length === 0 ? (
              <Text style={styles.targetText}>질문을 받을 친구가 없어요.</Text>
            ) : null}
          </View>
          {submitError ? <Text accessibilityRole="alert" style={styles.friendFeedRefreshError}>{submitError}</Text> : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="질문 보내기"
            onPress={submit}
            disabled={!content.trim() || selectedTargets.length === 0 || isSubmitting}
            style={[
              styles.sendQuestion,
              (!content.trim() || selectedTargets.length === 0 || isSubmitting) &&
                styles.sendQuestionDisabled,
            ]}
          >
            <Send size={13} color={colors.white} />
            <Text style={styles.sendQuestionText}>{isSubmitting ? '질문 보내는 중...' : '질문 보내기'}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function CalendarOverlay({
  accentColor,
  cardTopOffset,
  isFriendTheme,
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
  accentColor: string;
  cardTopOffset: number;
  isFriendTheme: boolean;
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
  const [openSelector, setOpenSelector] = useState<'year' | 'month' | null>(
    null,
  );
  const selectableYears = Array.from({ length: 11 }, (_, index) =>
    Math.max(1, year - 5 + index),
  );

  const moveMonth = (offset: number) => {
    const nextDate = new Date(year, month - 1 + offset, 1);
    onMonthChange(nextDate.getFullYear(), nextDate.getMonth() + 1);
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

  const renderSelectorPanel = (selector: 'year' | 'month') => (
    <View
      testID={`조회 ${selector === 'year' ? '연도' : '월'} 선택 목록`}
      style={styles.selectorPanel}
    >
      <ScrollView
        nestedScrollEnabled
        showsVerticalScrollIndicator
        contentContainerStyle={styles.selectorOptions}
      >
        {(selector === 'year'
          ? selectableYears
          : Array.from({length: 12}, (_, index) => index + 1)
        ).map(value => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={`${value}${selector === 'year' ? '년' : '월'} 선택`}
            onPress={() => selectFromList(value)}
            style={[
              styles.selectorOption,
              value === (selector === 'year' ? year : month) &&
                (isFriendTheme
                  ? styles.friendSelectorOptionSelected
                  : styles.selectorOptionSelected),
            ]}
          >
            <Text
              style={[
                styles.selectorOptionText,
                value === (selector === 'year' ? year : month) &&
                  (isFriendTheme
                    ? styles.friendSelectorOptionTextSelected
                    : styles.selectorOptionTextSelected),
              ]}
            >
              {value}
              {selector === 'year' ? '년' : '월'}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <Modal transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.calendarOverlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="조회 기간 선택 영역 닫기"
          testID="calendar-dismiss"
          style={styles.calendarDismiss}
          onPress={onClose}
        />
        <View
          style={[
            styles.calendarCard,
            {top: cardTopOffset},
          ]}>
        <View style={styles.calendarTitleRow}>
          <CalendarDays size={15} color={accentColor} />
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
                period === item &&
                  (isFriendTheme
                    ? styles.friendPeriodSelected
                    : styles.periodSelected),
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
        <View
          style={[
            styles.monthHeader,
            isFriendTheme && styles.friendMonthHeader,
          ]}>
          <Pressable
            accessibilityLabel="이전 달"
            onPress={() => moveMonth(-1)}
            style={styles.monthButton}
          >
            <ChevronLeft size={13} color={colors.muted} />
          </Pressable>
          <View style={styles.monthSelectors}>
            <View style={styles.monthSelectorWrapper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="조회 연도 선택 목록 열기"
                onPress={() =>
                  setOpenSelector(current =>
                    current === 'year' ? null : 'year',
                  )
                }
                style={styles.monthSelectBox}
              >
                <Text style={styles.monthSelectText}>{year}년</Text>
                <ChevronDown size={12} color={colors.muted} />
              </Pressable>
              {openSelector === 'year' ? renderSelectorPanel('year') : null}
            </View>
            <View style={styles.monthSelectorWrapper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="조회 월 선택 목록 열기"
                onPress={() =>
                  setOpenSelector(current =>
                    current === 'month' ? null : 'month',
                  )
                }
                style={styles.monthSelectBox}
              >
                <Text style={styles.monthSelectText}>{month}월</Text>
                <ChevronDown size={12} color={colors.muted} />
              </Pressable>
              {openSelector === 'month' ? renderSelectorPanel('month') : null}
            </View>
          </View>
          <Pressable
            accessibilityLabel="다음 달"
            onPress={() => moveMonth(1)}
            style={styles.monthButton}
          >
            <ChevronRight size={13} color={colors.muted} />
          </Pressable>
        </View>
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
                      isFriendTheme && styles.friendRangeTrack,
                      (isRangeStart || isWeekStart) && styles.rangeTrackStart,
                      (isRangeEnd || isWeekEnd) && styles.rangeTrackEnd,
                      isRangeStart && styles.rangeTrackFromMiddle,
                      isRangeEnd && styles.rangeTrackToMiddle,
                    ]}
                  />
                ) : null}
                <View
                  style={[
                    styles.rangeDay,
                    isRangeEdge &&
                      (isFriendTheme
                        ? styles.friendRangeEdge
                        : styles.rangeEdge),
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      index % 7 === 0 && styles.calendarSunday,
                      index % 7 === 6 && styles.calendarSaturday,
                      isInRange &&
                        (isFriendTheme
                          ? styles.friendRangeDayText
                          : styles.rangeDayText),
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
        <Pressable
          accessibilityLabel="조회 기간 적용"
          onPress={onApply}
          style={[
            styles.applyButton,
            isFriendTheme && styles.friendApplyButton,
          ]}>
          <Check size={13} color={colors.white} />
          <Text style={styles.applyText}>적용하기</Text>
        </Pressable>
        </View>
      </View>
    </Modal>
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
    <View
      testID="personal-date-section"
      style={[
        styles.personalDateSection,
        group.posts.some(post => post.id === openPostMenuId) && styles.personalDateSectionWithOpenMenu,
      ]}>
      <View testID={`personal-date-header-${group.date}`} style={styles.dateStrip}>
        <View style={styles.dateHeaderRow}>
          <View style={styles.dateLeft}>
            <CalendarDays size={18} color={colors.personal.accent} />
            <Text
              testID={`personal-date-summary-${group.date}`}
              style={styles.dateSummary}
            >
              {formatRangeSummary(group.date, group.date)}
            </Text>
          </View>
          {representativeEmotion ? (
            <View
              testID={`representative-emotion-summary-${group.date}`}
              style={styles.representativeSummary}>
              <Text style={styles.representativeSummaryCrown}>👑</Text>
              <Text style={styles.representativeSummaryText}>
                {EMOTIONS.find(item => item.type === representativeEmotion)
                  ?.label}
              </Text>
            </View>
          ) : null}
        </View>
        <View
          testID={`personal-date-divider-${group.date}`}
          style={styles.dateDivider}
        />
        <View
          testID={`representative-hint-${group.date}`}
          style={styles.representativeHint}>
          <View style={styles.representativeHintLabel}>
            <Crown size={14} color={colors.personal.accent} fill="#FFF2E8" />
            <Text style={styles.representativeHintText}>대표 감정</Text>
          </View>
          <View
            testID={`representative-emotion-list-${group.date}`}
            style={styles.representativeEmotionList}>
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
                  <EmotionImage emotion={emotion} size={isSelected ? 22 : 18} />
                </Pressable>
              );
            })}
          </View>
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
          onRepresentativeClear={() => onRepresentativeClear(post.id)}
          onEdit={() => onEdit(post)}
          onDelete={() => onDelete(post)}
          menuOpen={openPostMenuId === post.id}
          onMenuOpenChange={open => onPostMenuOpenChange(post.id, open)}
        />
      ))}
    </View>
  );
}

function EmptyState({
  message,
  detail,
}: {
  message: string;
  detail?: string;
}) {
  return (
    <View style={styles.empty}>
      <Sparkles size={24} color={colors.muted} />
      <Text style={styles.emptyText}>{message}</Text>
      {detail ? <Text style={styles.emptyDetail}>{detail}</Text> : null}
    </View>
  );
}

function FriendFeedLoading() {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>그룹 피드를 불러오는 중이에요.</Text>
    </View>
  );
}

function FriendFeedLoadError({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => Promise<void>;
}) {
  return (
    <View style={styles.empty}>
      <Text accessibilityRole="alert" style={styles.emptyText}>
        {message ?? '그룹 피드를 불러오지 못했어요.'}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="그룹 피드 다시 불러오기"
        onPress={() => {
          onRetry();
        }}
        style={styles.retryButton}>
        <Text style={styles.retryButtonText}>다시 시도</Text>
      </Pressable>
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
  personalDateSection: {position: 'relative'},
  personalDateSectionWithOpenMenu: {zIndex: 1},
  scroll: { flex: 1 },
  friendScroll: {backgroundColor: colors.friends.background},
  personalContent: { paddingTop: 14, paddingBottom: 28 },
  personalContentRefreshing: { paddingTop: 56 },
  friendContent: {paddingTop: 16, paddingBottom: 28},
  friendContentRefreshing: {paddingTop: 56},
  dateStrip: {
    marginHorizontal: 12,
    marginBottom: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F3EADF',
    borderRadius: 12,
    backgroundColor: colors.personal.surface,
  },
  dateHeaderRow: {
    height: 42,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateDivider: {
    height: 1,
    backgroundColor: colors.line,
  },
  dateLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateSummary: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.body,
  },
  representativeSummary: {
    height: 24,
    paddingLeft: 7,
    paddingRight: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderColor: '#F5C649',
    borderRadius: 12,
    backgroundColor: '#FFF9E8',
  },
  representativeSummaryCrown: {fontSize: 10, lineHeight: 12},
  representativeSummaryText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.body,
  },
  representativeHint: {
    height: 43,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  representativeHintLabel: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
    gap: 4,
  },
  representativeHintText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
  },
  representativeEmotionList: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 3,
  },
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
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F5C649',
    borderRadius: 15,
    backgroundColor: '#FFF9E8',
  },
  representativeEmotionCrown: {
    position: 'absolute',
    top: -5,
    zIndex: 1,
    fontSize: 13,
    lineHeight: 14,
  },
  friendTabs: {
    height: 52,
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.friends.border,
  },
  friendTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  friendTabSelected: { borderBottomColor: colors.friends.accent },
  friendTabText: {fontSize: 14, fontWeight: '800', color: '#9EA5A1'},
  friendTabTextSelected: { color: colors.friends.accent },
  countBadge: {
    minWidth: 22,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.friends.soft,
  },
  countText: {fontSize: 10, fontWeight: '800', color: colors.friends.accent},
  questionBanner: {
    minHeight: 88,
    marginHorizontal: 10,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.friends.border,
    borderRadius: 16,
    backgroundColor: colors.friends.soft,
  },
  bannerCopy: { flex: 1 },
  bannerGroup: {fontSize: 11, fontWeight: '700', color: colors.friends.accent},
  bannerTitle: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: '900',
    color: colors.ink,
  },
  questionButton: {
    height: 40,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 10,
    backgroundColor: colors.friends.accent,
  },
  questionButtonText: {fontSize: 12, fontWeight: '900', color: colors.white},
  questionCard: {
    marginHorizontal: 10,
    marginBottom: 16,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.friends.border,
    backgroundColor: colors.white,
  },
  questionHeader: { flexDirection: 'row', alignItems: 'center' },
  questionAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.friends.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionAvatarText: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.friends.accent,
  },
  questionAuthorBlock: {marginLeft: 9},
  questionAuthorRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  questionAuthor: {fontSize: 14, fontWeight: '900', color: colors.ink},
  qaBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#FFE9EE',
  },
  qaText: {fontSize: 9, fontWeight: '900', color: '#E36C83'},
  questionDate: {fontSize: 10, color: colors.muted, marginTop: 3},
  questionBody: {
    marginTop: 14,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#FFF7F8',
    borderWidth: 1,
    borderColor: '#FDE8EB',
  },
  questionText: {fontSize: 14, lineHeight: 20, color: colors.ink},
  questionMeta: {marginTop: 8, fontSize: 10, color: '#A4A6A2'},
  answerLabel: {
    marginTop: 12,
    fontSize: 11,
    fontWeight: '800',
    color: colors.muted,
  },
  answerPreview: {
    marginTop: 9,
    padding: 12,
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F0F0EB',
    backgroundColor: '#FAFAF9',
  },
  answerAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#197A8B',
  },
  answerAvatarText: {fontSize: 11, color: colors.white, fontWeight: '900'},
  answerCopy: {flex: 1, marginLeft: 8},
  answerAuthor: {fontSize: 11, fontWeight: '900', color: colors.ink},
  answerText: {marginTop: 4, fontSize: 11, lineHeight: 15, color: '#646A66'},
  answerInputRow: {
    height: 42,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8ECE8',
    borderRadius: 10,
  },
  answerInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 12,
    color: colors.ink,
  },
  sendButton: {
    width: 42,
    height: 42,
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
  targetHeading: {marginTop: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  targetHeadingLabel: {marginTop: 0},
  selectAllTargets: {minHeight: 44, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center'},
  selectAllTargetsText: {fontSize: 11, fontWeight: '800', color: colors.friends.accent},
  targetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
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
    flex: 1,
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
    left: 22,
    right: 22,
    padding: 13,
    borderRadius: 14,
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
  friendPeriodSelected: {backgroundColor: colors.friends.soft},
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
  friendMonthHeader: {backgroundColor: colors.friends.soft},
  monthButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthSelectors: {flexDirection: 'row', alignItems: 'center', gap: 2},
  monthSelectorWrapper: {position: 'relative', zIndex: 10},
  monthSelectBox: {
    height: 26,
    paddingHorizontal: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: 6,
  },
  monthSelectText: {fontSize: 11, fontWeight: '900', color: colors.ink},
  selectorPanel: {
    position: 'absolute',
    top: 28,
    left: 0,
    zIndex: 10,
    elevation: 10,
    width: '100%',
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
  selectorOptions: { paddingVertical: 1 },
  selectorOption: {
    height: 21,
    paddingHorizontal: 7,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  selectorOptionSelected: { backgroundColor: '#FFF0E7' },
  friendSelectorOptionSelected: {backgroundColor: colors.friends.soft},
  selectorOptionText: { fontSize: 10, fontWeight: '700', color: colors.muted },
  selectorOptionTextSelected: {
    color: colors.personal.accent,
    fontWeight: '900',
  },
  friendSelectorOptionTextSelected: {
    color: colors.friends.accent,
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
  friendRangeTrack: {backgroundColor: colors.friends.soft},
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
  friendRangeEdge: {backgroundColor: colors.friends.accent},
  dayText: { fontSize: 8, color: '#777873' },
  calendarSunday: { color: '#F06C88' },
  calendarSaturday: { color: '#4CA9CE' },
  rangeDayText: { color: colors.personal.accent, fontWeight: '800' },
  friendRangeDayText: {color: colors.friends.accent, fontWeight: '800'},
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
  friendApplyButton: {backgroundColor: colors.friends.accent},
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
  friendFeedRefreshError: {
    marginHorizontal: 16,
    marginTop: 8,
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
