import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  clearRepresentativeEmotion as clearRepresentativeEmotionRequest,
  deletePersonalPost,
  fetchPersonalFeed,
  selectRepresentativeEmotion,
} from '../../../services/personalFeed';
import {Post} from '../../../types';
import {
  getInitialDateRange,
  matchesDateRange,
  parseDateKey,
  PeriodType,
  PresetPeriod,
  toDateKey,
} from '../model/dateRange';
import {PersonalFeedDateGroup, PersonalFeedStatus} from '../model/types';

interface UsePersonalFeedOptions {
  enabled: boolean;
  calendarOpen: boolean;
  syncRepresentativeEmotions: (posts: Post[]) => void;
  toggleRepresentativeEmotion: (post: Post) => void;
  clearRepresentativeEmotion: (recordDate: string) => void;
  representativeEmotions: Record<string, {postId: string; emotion: Post['emotion']}>;
}

export function usePersonalFeed({
  enabled,
  calendarOpen,
  syncRepresentativeEmotions,
  toggleRepresentativeEmotion,
  clearRepresentativeEmotion,
  representativeEmotions,
}: UsePersonalFeedOptions) {
  const [initialRange] = useState(getInitialDateRange);
  const [personalPosts, setPersonalPosts] = useState<Post[]>([]);
  const [openPostMenuId, setOpenPostMenuId] = useState<string | null>(null);
  const [deletingPost, setDeletingPost] = useState<Post | null>(null);
  const [postActionError, setPostActionError] = useState<string | null>(null);
  const [representativeActionError, setRepresentativeActionError] = useState<
    string | null
  >(null);
  const [postActionPending, setPostActionPending] = useState(false);
  const [personalFeedStatus, setPersonalFeedStatus] =
    useState<PersonalFeedStatus>('loading');
  const [personalFeedError, setPersonalFeedError] = useState<string | null>(
    null,
  );
  const [isPersonalFeedRefreshing, setIsPersonalFeedRefreshing] =
    useState(false);
  const personalFeedRefreshingRef = useRef(false);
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

  const handleRepresentativeSelect = async (post: Post) => {
    setRepresentativeActionError(null);
    try {
      await selectRepresentativeEmotion(post.id);
      toggleRepresentativeEmotion(post);
    } catch (error) {
      setRepresentativeActionError(
        error instanceof Error
          ? error.message
          : '대표 감정을 저장하지 못했어요.',
      );
    }
  };

  const handleRepresentativeClear = async (
    representativePostId: string,
    recordDate: string,
  ) => {
    setRepresentativeActionError(null);
    try {
      await clearRepresentativeEmotionRequest(representativePostId);
      clearRepresentativeEmotion(recordDate);
    } catch (error) {
      setRepresentativeActionError(
        error instanceof Error
          ? error.message
          : '대표 감정 지정을 해제하지 못했어요.',
      );
    }
  };

  const deletePost = async (post: Post) => {
    setPostActionPending(true);
    try {
      await deletePersonalPost(post.id);
      setPersonalPosts(current => current.filter(item => item.id !== post.id));
      const recordDate = (post.recordDate ?? post.createdAt).slice(0, 10);
      if (representativeEmotions[recordDate]?.postId === post.id) {
        clearRepresentativeEmotion(recordDate);
      }
      setDeletingPost(null);
    } catch (error) {
      setPostActionError(
        error instanceof Error ? error.message : '게시글을 삭제하지 못했어요.',
      );
    } finally {
      setPostActionPending(false);
    }
  };

  const requestPostDelete = (post: Post) => {
    setDeletingPost(post);
    setPostActionError(null);
  };

  const loadPersonalFeed = useCallback(async () => {
    setPersonalFeedStatus('loading');
    setPersonalFeedError(null);

    try {
      const nextPosts = await fetchPersonalFeed(rangeStart, rangeEnd);
      setPersonalPosts(nextPosts);
      syncRepresentativeEmotions(nextPosts);
      setPersonalFeedStatus('ready');
    } catch (error) {
      setPersonalFeedStatus('error');
      setPersonalFeedError(
        error instanceof Error
          ? error.message
          : '개인 피드를 불러오지 못했습니다.',
      );
    }
  }, [rangeEnd, rangeStart, syncRepresentativeEmotions]);

  const refreshPersonalFeed = useCallback(async () => {
    if (personalFeedRefreshingRef.current) {
      return;
    }

    personalFeedRefreshingRef.current = true;
    setIsPersonalFeedRefreshing(true);
    setPersonalFeedError(null);

    try {
      const nextPosts = await fetchPersonalFeed(rangeStart, rangeEnd);
      setPersonalPosts(nextPosts);
      syncRepresentativeEmotions(nextPosts);
    } catch (error) {
      setPersonalFeedError(
        error instanceof Error
          ? error.message
          : '개인 피드를 새로고침하지 못했습니다.',
      );
    } finally {
      personalFeedRefreshingRef.current = false;
      setIsPersonalFeedRefreshing(false);
    }
  }, [rangeEnd, rangeStart, syncRepresentativeEmotions]);

  useEffect(() => {
    if (enabled) {
      loadPersonalFeed();
    }
  }, [enabled, loadPersonalFeed]);

  useEffect(() => {
    if (!calendarOpen) {
      return;
    }
    const displayDate = parseDateKey(rangeEnd);
    setDraftPeriod(period);
    setDraftStart(rangeStart);
    setDraftEnd(rangeEnd);
    setDraftYear(displayDate.year);
    setDraftMonth(displayDate.month);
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
    } else if (selectedDate < draftStart) {
      setDraftEnd(draftStart);
      setDraftStart(selectedDate);
    } else {
      setDraftEnd(selectedDate);
    }
  };

  const personalPostGroups = useMemo<PersonalFeedDateGroup[]>(() => {
    const postsByDate = new Map<string, Post[]>();
    personalPosts
      .filter(
        post =>
          post.type === 'personal' &&
          matchesDateRange(post.recordDate ?? post.createdAt, rangeStart, rangeEnd),
      )
      .forEach(post => {
        const recordDate = (post.recordDate ?? post.createdAt).slice(0, 10);
        postsByDate.set(recordDate, [...(postsByDate.get(recordDate) ?? []), post]);
      });

    return Array.from(postsByDate, ([date, posts]) => ({date, posts}));
  }, [personalPosts, rangeEnd, rangeStart]);

  return {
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
    setDraftPeriod,
    setDraftStart,
    setDraftYear,
    setOpenPostMenuId,
    setPeriod,
    setPostActionError,
    setRangeEnd,
    setRangeStart,
    deletePost,
  };
}
