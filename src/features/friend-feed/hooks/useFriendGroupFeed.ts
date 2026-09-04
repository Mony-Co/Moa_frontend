import {useCallback, useEffect, useState} from 'react';
import {Post} from '../../../types';
import {fetchFriendGroupFeed} from '../api/friendFeedApi';

export type FriendGroupFeedStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useFriendGroupFeed(groupId: string | undefined) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [status, setStatus] = useState<FriendGroupFeedStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!groupId) {
      setPosts([]);
      setStatus('idle');
      setError(null);
      return;
    }

    setStatus('loading');
    setError(null);
    try {
      setPosts(await fetchFriendGroupFeed(groupId));
      setStatus('ready');
    } catch (requestError) {
      setPosts([]);
      setStatus('error');
      setError(
        requestError instanceof Error
          ? requestError.message
          : '그룹 피드를 불러오지 못했어요.',
      );
    }
  }, [groupId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {posts, status, error, refresh};
}
