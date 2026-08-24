import React, {useCallback, useEffect, useMemo, useState} from 'react';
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
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react-native';
import {PostCard} from '../components/PostCard';
import {EmotionImage} from '../components/EmotionImage';
import {fetchPersonalFeed} from '../services/personalFeed';
import {useApp} from '../state/AppContext';
import {colors} from '../theme';
import {Post} from '../types';

type PresetPeriod = 'today' | 'week' | 'month';
type PeriodType = PresetPeriod | 'custom';
type PersonalFeedStatus = 'loading' | 'ready' | 'error';

const periodLabels: Record<PresetPeriod, string> = {
  today: '오늘',
  week: '최근 7일',
  month: '이번 달',
};
interface DateRange {
  start: string;
  end: string;
}

function buildCalendarDays(year: number, month: number) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();
  const cells = Array.from({length: firstWeekday + lastDate}, (_, index) =>
    index < firstWeekday ? '' : String(index - firstWeekday + 1),
  );
  while (cells.length % 7 !== 0) {
    cells.push('');
  }
  return cells;
}

function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(
    2,
    '0',
  )}`;
}

function getInitialDateRange(now = new Date()): DateRange {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(end);
  start.setDate(end.getDate() - 6);

  return {
    start: toDateKey(
      start.getFullYear(),
      start.getMonth() + 1,
      start.getDate(),
    ),
    end: toDateKey(end.getFullYear(), end.getMonth() + 1, end.getDate()),
  };
}

function formatRangeSummary(start: string, end: string) {
  const [startYear, startMonth, startDay] = start.split('-').map(Number);
  const [endYear, endMonth, endDay] = end.split('-').map(Number);
  if (start === end) {
    return `${startMonth}월 ${startDay}일`;
  }
  if (startYear === endYear && startMonth === endMonth) {
    return `${startMonth}월 ${startDay}일 - ${endMonth}월 ${endDay}일`;
  }
  return `${startYear}.${startMonth}.${startDay} - ${endYear}.${endMonth}.${endDay}`;
}

function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return {year, month, day};
}

function matchesDateRange(createdAt: string, start: string, end: string) {
  const createdDate = createdAt.slice(0, 10);
  return createdDate >= start && createdDate <= end;
}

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
    toggleReaction,
  } = useApp();
  const [initialRange] = useState(getInitialDateRange);
  const [friendTab, setFriendTab] = useState<'feed' | 'questions'>('feed');
  const [questionOpen, setQuestionOpen] = useState(false);
  const [personalPosts, setPersonalPosts] = useState<Post[]>([]);
  const [headerRepresentativeDate, setHeaderRepresentativeDate] = useState<
    string | null
  >(null);
  const [personalFeedStatus, setPersonalFeedStatus] =
    useState<PersonalFeedStatus>('loading');
  const [personalFeedError, setPersonalFeedError] = useState<string | null>(
    null,
  );
  const [period, setPeriod] = useState<PeriodType>('week');
  const [rangeStart, setRangeStart] = useState(initialRange.start);
  const [rangeEnd, setRangeEnd] = useState(initialRange.end);
  const [draftPeriod, setDraftPeriod] = useState<PeriodType>('week');
  const [draftStart, setDraftStart] = useState(initialRange.start);
  const [draftEnd, setDraftEnd] = useState<string | null>(initialRange.end);
  const [draftYear, setDraftYear] = useState(
    () => parseDateKey(initialRange.start).year,
  );
  const [draftMonth, setDraftMonth] = useState(
    () => parseDateKey(initialRange.start).month,
  );
  const isPersonal = currentTheme === 'personal';
  const periodSummary = formatRangeSummary(rangeStart, rangeEnd);
  const displayedRepresentativeDate = headerRepresentativeDate ?? rangeEnd;
  const displayedRepresentativeEmotion =
    representativeEmotions[displayedRepresentativeDate]?.emotion;

  const handleRepresentativeSelect = (post: Post) => {
    const recordDate = (post.recordDate ?? post.createdAt).slice(0, 10);
    const isSelectedPost =
      representativeEmotions[recordDate]?.postId === post.id;
    toggleRepresentativeEmotion(post);
    setHeaderRepresentativeDate(isSelectedPost ? null : recordDate);
  };

  const handleHeaderRepresentativeClear = () => {
    if (!representativeEmotions[displayedRepresentativeDate]) {
      return;
    }
    clearRepresentativeEmotion(displayedRepresentativeDate);
    setHeaderRepresentativeDate(null);
  };

  const loadPersonalFeed = useCallback(async () => {
    setPersonalFeedStatus('loading');
    setPersonalFeedError(null);

    try {
      const nextPosts = await fetchPersonalFeed(rangeStart, rangeEnd);
      setPersonalPosts(nextPosts);
      setPersonalFeedStatus('ready');
    } catch (error) {
      setPersonalFeedStatus('error');
      setPersonalFeedError(
        error instanceof Error
          ? error.message
          : '개인 피드를 불러오지 못했습니다.',
      );
    }
  }, [rangeEnd, rangeStart]);

  useEffect(() => {
    if (!isPersonal) {
      return;
    }
    loadPersonalFeed();
  }, [isPersonal, loadPersonalFeed]);

  useEffect(() => {
    if (!calendarOpen) {
      return;
    }
    const startDate = parseDateKey(rangeStart);
    setDraftPeriod(period);
    setDraftStart(rangeStart);
    setDraftEnd(rangeEnd);
    setDraftYear(startDate.year);
    setDraftMonth(startDate.month);
  }, [calendarOpen, period, rangeEnd, rangeStart]);

  const selectPreset = (nextPeriod: PresetPeriod) => {
    const today = new Date();
    let start = new Date(today);
    let end = new Date(today);
    if (nextPeriod === 'week') {
      start.setDate(today.getDate() - 6);
    }
    if (nextPeriod === 'month') {
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    }
    setDraftPeriod(nextPeriod);
    setDraftStart(
      toDateKey(start.getFullYear(), start.getMonth() + 1, start.getDate()),
    );
    setDraftEnd(
      toDateKey(end.getFullYear(), end.getMonth() + 1, end.getDate()),
    );
    setDraftYear(today.getFullYear());
    setDraftMonth(today.getMonth() + 1);
  };

  const selectRangeDay = (day: string) => {
    const selectedDate = toDateKey(draftYear, draftMonth, Number(day));
    setDraftPeriod('custom');
    if (draftEnd) {
      setDraftStart(selectedDate);
      setDraftEnd(null);
      return;
    }
    if (selectedDate < draftStart) {
      setDraftEnd(draftStart);
      setDraftStart(selectedDate);
      return;
    }
    setDraftEnd(selectedDate);
  };

  const visiblePosts = useMemo(
    () =>
      (isPersonal ? personalPosts : posts).filter(post =>
        isPersonal
          ? post.type === 'personal' &&
            matchesDateRange(
              post.recordDate ?? post.createdAt,
              rangeStart,
              rangeEnd,
            )
          : post.groupId === selectedGroup?.id && post.type !== 'personal',
      ),
    [isPersonal, personalPosts, posts, rangeEnd, rangeStart, selectedGroup?.id],
  );
  const visibleQuestions = questions.filter(
    question => question.groupId === selectedGroup?.id,
  );

  if (isPersonal) {
    return (
      <View style={styles.personalRoot}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.personalContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.dateStrip}>
            <View style={styles.dateLeft}>
              <CalendarDays size={16} color={colors.personal.accent} />
              <View>
                <Text
                  testID="personal-date-range-summary"
                  style={styles.dateSummary}>
                  {periodSummary}
                </Text>
              </View>
            </View>
            <View style={styles.representativeHint}>
              <Text style={styles.representativeHintText}>
                오늘의 대표 감정 지정
              </Text>
              {displayedRepresentativeEmotion ? (
                <>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="오늘의 대표 감정 해제"
                    onPress={handleHeaderRepresentativeClear}
                    style={styles.selectedRepresentativeEmotion}>
                    <EmotionImage
                      emotion={displayedRepresentativeEmotion}
                      size={21}
                    />
                  </Pressable>
                  <View style={styles.representativeEmotionSlot} />
                </>
              ) : (
                <>
                  <EmotionImage emotion="calm" size={21} />
                  <EmotionImage emotion="joy" size={21} />
                </>
              )}
            </View>
          </View>

          {personalFeedStatus === 'loading' ? (
            <PersonalFeedLoading />
          ) : personalFeedStatus === 'error' ? (
            <PersonalFeedLoadError
              message={personalFeedError}
              onRetry={loadPersonalFeed}
            />
          ) : visiblePosts.length > 0 ? (
            visiblePosts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                theme={currentTheme}
                onReaction={toggleReaction}
                isRepresentative={
                  representativeEmotions[
                    (post.recordDate ?? post.createdAt).slice(0, 10)
                  ]?.postId === post.id
                }
                onRepresentativeSelect={() => handleRepresentativeSelect(post)}
              />
            ))
          ) : (
            <PersonalFeedNoResults />
          )}
        </ScrollView>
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
          ]}>
          <Text
            style={[
              styles.friendTabText,
              friendTab === 'feed' && styles.friendTabTextSelected,
            ]}>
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
          ]}>
          <Text
            style={[
              styles.friendTabText,
              friendTab === 'questions' && styles.friendTabTextSelected,
            ]}>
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
        showsVerticalScrollIndicator={false}>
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
            style={styles.questionButton}>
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
      onRequestClose={onClose}>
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
                  ]}>
                  {selected ? <Check size={10} color={colors.white} /> : null}
                  <Text
                    style={[
                      styles.targetText,
                      selected && styles.targetTextSelected,
                    ]}>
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
            ]}>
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
  const recordedDays = year === 2026 && month === 7 ? ['20', '27'] : [];

  const moveMonth = (offset: number) => {
    const nextDate = new Date(year, month - 1 + offset, 1);
    onMonthChange(nextDate.getFullYear(), nextDate.getMonth() + 1);
  };

  return (
    <View style={styles.calendarOverlay}>
      <Pressable
        accessibilityLabel="조회 기간 선택 닫기"
        style={styles.calendarDismiss}
        onPress={onClose}
      />
      <View style={styles.calendarCard}>
        <View style={styles.calendarTitleRow}>
          <CalendarDays size={15} color={colors.personal.accent} />
          <Text style={styles.calendarTitle}>조회 기간 선택</Text>
        </View>
        <View style={styles.periodTabs}>
          {(Object.keys(periodLabels) as PresetPeriod[]).map(item => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{selected: period === item}}
              onPress={() => onPeriodChange(item)}
              style={[
                styles.periodTab,
                period === item && styles.periodSelected,
              ]}>
              <Text
                style={[
                  styles.periodText,
                  period === item && styles.periodTextSelected,
                ]}>
                {periodLabels[item]}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.monthHeader}>
          <Pressable
            accessibilityLabel="이전 달"
            onPress={() => moveMonth(-1)}
            style={styles.monthButton}>
            <ChevronLeft size={13} color={colors.muted} />
          </Pressable>
          <Text style={styles.monthText}>
            {year}년 {month}월
          </Text>
          <Pressable
            accessibilityLabel="다음 달"
            onPress={() => moveMonth(1)}
            style={styles.monthButton}>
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
              ]}>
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
            const recorded = recordedDays.includes(day);
            return (
              <Pressable
                key={`${day}-${index}`}
                disabled={!day}
                accessibilityRole={day ? 'button' : undefined}
                accessibilityLabel={day ? `${month}월 ${day}일` : undefined}
                accessibilityState={day ? {selected: isInRange} : undefined}
                onPress={() => onDayChange(day)}
                style={styles.calendarCell}>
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
                  style={[styles.rangeDay, isRangeEdge && styles.rangeEdge]}>
                  <Text
                    style={[
                      styles.dayText,
                      index % 7 === 0 && styles.calendarSunday,
                      index % 7 === 6 && styles.calendarSaturday,
                      isInRange && styles.rangeDayText,
                      isRangeEdge && styles.rangeEdgeText,
                    ]}>
                    {day}
                  </Text>
                  {recorded ? <EmotionImage emotion="joy" size={17} /> : null}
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

function EmptyState({message, detail}: {message: string; detail: string}) {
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
        style={styles.retryButton}>
        <Text style={styles.retryButtonText}>다시 시도</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  personalRoot: {flex: 1},
  scroll: {flex: 1},
  personalContent: {paddingTop: 12, paddingBottom: 24},
  friendContent: {paddingTop: 9, paddingBottom: 20},
  dateStrip: {
    minHeight: 46,
    marginHorizontal: 12,
    marginBottom: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.62)',
  },
  dateLeft: {flexDirection: 'row', alignItems: 'center', gap: 7},
  dateSummary: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '700',
    color: colors.body,
  },
  representativeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  representativeHintText: {fontSize: 9, color: colors.muted},
  selectedRepresentativeEmotion: {
    width: 21,
    height: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F5C649',
    borderRadius: 11,
    backgroundColor: '#FFF9E8',
  },
  representativeEmotionSlot: {width: 21, height: 21},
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
  friendTabSelected: {borderBottomColor: colors.friends.accent},
  friendTabText: {fontSize: 10, fontWeight: '800', color: '#9EA5A1'},
  friendTabTextSelected: {color: colors.friends.accent},
  countBadge: {
    minWidth: 18,
    height: 14,
    paddingHorizontal: 4,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.friends.soft,
  },
  countText: {fontSize: 7, fontWeight: '800', color: colors.friends.accent},
  questionBanner: {
    minHeight: 56,
    marginHorizontal: 13,
    marginBottom: 9,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8E9D4',
    borderRadius: 10,
    backgroundColor: '#F8FCF6',
  },
  bannerCopy: {flex: 1},
  bannerGroup: {fontSize: 7, color: '#97A69F'},
  bannerTitle: {
    marginTop: 4,
    fontSize: 9,
    fontWeight: '900',
    color: colors.ink,
  },
  questionButton: {
    height: 29,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 8,
    backgroundColor: colors.friends.accent,
  },
  questionButtonText: {fontSize: 8, fontWeight: '900', color: colors.white},
  questionCard: {
    marginHorizontal: 13,
    marginBottom: 10,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E4EFE1',
    backgroundColor: colors.white,
  },
  questionHeader: {flexDirection: 'row', alignItems: 'center'},
  questionAvatar: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: colors.friends.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionAvatarText: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.friends.accent,
  },
  questionAuthorBlock: {marginLeft: 7},
  questionAuthorRow: {flexDirection: 'row', alignItems: 'center', gap: 5},
  questionAuthor: {fontSize: 9, fontWeight: '900', color: colors.ink},
  qaBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#FFE9EE',
  },
  qaText: {fontSize: 6, fontWeight: '900', color: '#E36C83'},
  questionDate: {fontSize: 6, color: colors.muted, marginTop: 2},
  questionBody: {
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#FCFEFB',
    borderWidth: 1,
    borderColor: '#E5F0E2',
  },
  questionText: {fontSize: 9, lineHeight: 15, color: colors.ink},
  questionMeta: {marginTop: 7, fontSize: 6, color: '#A4A6A2'},
  answerLabel: {
    marginTop: 10,
    fontSize: 7,
    fontWeight: '800',
    color: colors.muted,
  },
  answerPreview: {
    marginTop: 7,
    padding: 9,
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
  answerAvatarText: {fontSize: 8, color: colors.white, fontWeight: '900'},
  answerCopy: {flex: 1, marginLeft: 7},
  answerAuthor: {fontSize: 7, fontWeight: '900', color: colors.ink},
  answerText: {marginTop: 3, fontSize: 7, lineHeight: 12, color: '#646A66'},
  answerInputRow: {
    height: 31,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8ECE8',
    borderRadius: 9,
  },
  answerInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 8,
    color: colors.ink,
  },
  sendButton: {
    width: 33,
    height: 31,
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
  sheetTitle: {fontSize: 12, fontWeight: '900', color: colors.ink},
  sheetLabel: {
    marginTop: 15,
    marginBottom: 7,
    fontSize: 8,
    fontWeight: '800',
    color: colors.muted,
  },
  questionInput: {
    minHeight: 100,
    padding: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E6EAE6',
    fontSize: 9,
    lineHeight: 15,
    color: colors.ink,
  },
  counter: {
    marginTop: 4,
    textAlign: 'right',
    fontSize: 6,
    color: colors.muted,
  },
  targetRow: {flexDirection: 'row', gap: 7},
  targetChip: {
    height: 27,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 14,
    backgroundColor: '#F0F3F0',
  },
  targetChipSelected: {backgroundColor: colors.friends.accent},
  targetText: {fontSize: 8, fontWeight: '800', color: colors.muted},
  targetTextSelected: {color: colors.white},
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
  sendQuestionDisabled: {backgroundColor: '#E9EBE8'},
  sendQuestionText: {fontSize: 9, fontWeight: '900', color: colors.white},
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
    left: 34,
    right: 34,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#52534F',
    backgroundColor: colors.white,
    shadowColor: '#302F2C',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 12,
  },
  calendarTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  calendarTitle: {fontSize: 11, fontWeight: '900', color: colors.ink},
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
  periodSelected: {backgroundColor: '#E9E9E7'},
  periodText: {fontSize: 7, fontWeight: '700', color: colors.muted},
  periodTextSelected: {color: colors.ink, fontWeight: '800'},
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
  monthText: {fontSize: 9, fontWeight: '900', color: colors.ink},
  weekRow: {marginTop: 9, flexDirection: 'row'},
  weekText: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: 6,
    color: colors.muted,
  },
  calendarGrid: {marginTop: 6, flexDirection: 'row', flexWrap: 'wrap'},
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
  rangeTrackFromMiddle: {left: '50%'},
  rangeTrackToMiddle: {right: '50%'},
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
  dayText: {fontSize: 6, color: '#777873'},
  calendarSunday: {color: '#F06C88'},
  calendarSaturday: {color: '#4CA9CE'},
  rangeDayText: {color: colors.personal.accent, fontWeight: '800'},
  rangeEdgeText: {color: colors.white, fontWeight: '900'},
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
  applyText: {fontSize: 9, fontWeight: '900', color: colors.white},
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
    fontSize: 10,
    fontWeight: '900',
    color: '#595D59',
  },
  emptyDetail: {marginTop: 6, fontSize: 7, color: colors.muted},
  retryButton: {
    height: 31,
    marginTop: 13,
    paddingHorizontal: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.personal.accent,
  },
  retryButtonText: {fontSize: 8, fontWeight: '900', color: colors.white},
});
