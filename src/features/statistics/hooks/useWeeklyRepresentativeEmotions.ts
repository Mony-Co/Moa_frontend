import {useCallback, useEffect, useState} from 'react';
import {fetchPersonalFeed} from '../../../services/personalFeed';
import {EmotionType, Post} from '../../../types';

type WeeklyRepresentativeEmotionStatus = 'loading' | 'ready' | 'error';

function getRepresentativeEmotionsByDate(posts: Post[]) {
  return posts.reduce<Record<string, EmotionType>>((emotionsByDate, post) => {
    if (!post.representative) {
      return emotionsByDate;
    }

    const recordDate = (post.recordDate ?? post.createdAt).slice(0, 10);
    emotionsByDate[recordDate] = post.emotion;
    return emotionsByDate;
  }, {});
}

export function useWeeklyRepresentativeEmotions(
  startDate: string,
  endDate: string,
) {
  const [status, setStatus] =
    useState<WeeklyRepresentativeEmotionStatus>('loading');
  const [emotionsByDate, setEmotionsByDate] = useState<
    Record<string, EmotionType>
  >({});
  const [reloadToken, setReloadToken] = useState(0);

  const retry = useCallback(() => {
    setReloadToken(current => current + 1);
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadRepresentativeEmotions = async () => {
      setStatus('loading');
      try {
        const posts = await fetchPersonalFeed(startDate, endDate);
        if (!isActive) {
          return;
        }
        setEmotionsByDate(getRepresentativeEmotionsByDate(posts));
        setStatus('ready');
      } catch {
        if (!isActive) {
          return;
        }
        setEmotionsByDate({});
        setStatus('error');
      }
    };

    loadRepresentativeEmotions();

    return () => {
      isActive = false;
    };
  }, [endDate, reloadToken, startDate]);

  return {emotionsByDate, retry, status};
}
