import {useCallback, useEffect, useRef, useState} from 'react';
import {ApiError} from '../../../services/apiClient';
import {
  createFriendComment,
  deleteFriendComment,
  fetchFriendComments,
  FriendComment,
  updateFriendComment,
} from '../api/friendCommentApi';

export function useFriendComments(groupId: string, postId: string, onCountChange: (count: number) => void) {
  const [comments, setComments] = useState<FriendComment[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'denied'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => () => { mountedRef.current = false; }, []);

  const handleError = (cause: unknown, fallback: string) => {
    const message = cause instanceof Error ? cause.message : fallback;
    setError(message);
    if (cause instanceof ApiError && [401, 403, 404].includes(cause.status)) {
      setComments([]);
      setStatus('denied');
    }
  };

  const refresh = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const next = await fetchFriendComments(groupId, postId);
      if (!mountedRef.current) { return; }
      setComments(next);
      setStatus('ready');
      onCountChange(next.length);
    } catch (cause) {
      if (!mountedRef.current) { return; }
      handleError(cause, '댓글을 불러오지 못했어요.');
      if (!(cause instanceof ApiError && [401, 403, 404].includes(cause.status))) {
        setStatus('error');
      }
    }
  }, [groupId, postId, onCountChange]);

  useEffect(() => { refresh(); }, [refresh]);

  const runAction = async (action: () => Promise<FriendComment[]>, fallback: string) => {
    if (pendingRef.current || status !== 'ready') { return false; }
    pendingRef.current = true;
    setPending(true);
    setError(null);
    try {
      const next = await action();
      if (!mountedRef.current) { return false; }
      setComments(next);
      onCountChange(next.length);
      return true;
    } catch (cause) {
      if (mountedRef.current) { handleError(cause, fallback); }
      return false;
    } finally {
      pendingRef.current = false;
      if (mountedRef.current) { setPending(false); }
    }
  };

  const create = (content: string) => runAction(async () => {
    const created = await createFriendComment(groupId, postId, content);
    return [...comments, created].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || Number(a.id) - Number(b.id));
  }, '댓글을 등록하지 못했어요.');

  const update = (commentId: string, content: string) => runAction(async () => {
    const updated = await updateFriendComment(groupId, postId, commentId, content);
    return comments.map(comment => comment.id === commentId ? updated : comment);
  }, '댓글을 수정하지 못했어요.');

  const remove = (commentId: string) => runAction(async () => {
    await deleteFriendComment(groupId, postId, commentId);
    return comments.filter(comment => comment.id !== commentId);
  }, '댓글을 삭제하지 못했어요.');

  return {comments, status, error, pending, refresh, create, update, remove};
}
