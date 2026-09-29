import {useCallback, useEffect, useRef, useState} from 'react';
import {Post} from '../../../types';
import {deleteFriendPost, fetchFriendGroupFeed} from '../api/friendFeedApi';
import {canManageFriendPost} from '../model/postPermissions';

export type FriendGroupFeedStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useFriendGroupFeed(
  groupId: string | undefined,
  userId?: string,
) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [status, setStatus] = useState<FriendGroupFeedStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [deletingPost, setDeletingPost] = useState<Post | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const deletePendingRef = useRef(false);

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

  useEffect(() => {
    setDeletingPost(null);
    setDeleteError(null);
  }, [groupId]);

  const requestDelete = (post: Post) => {
    if (!canManageFriendPost(post, groupId, userId)) {
      return;
    }
    setDeletingPost(post);
    setDeleteError(null);
  };

  const cancelDelete = () => {
    if (!deletePendingRef.current) {
      setDeletingPost(null);
      setDeleteError(null);
    }
  };

  const confirmDelete = async () => {
    if (
      !deletingPost ||
      !groupId ||
      deletePendingRef.current ||
      !canManageFriendPost(deletingPost, groupId, userId)
    ) {
      return;
    }
    deletePendingRef.current = true;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteFriendPost(groupId, deletingPost.id);
      setPosts(current =>
        current.filter(
          post => post.groupId !== groupId || post.id !== deletingPost.id,
        ),
      );
      setDeletingPost(null);
    } catch (requestError) {
      setDeleteError(
        requestError instanceof Error
          ? requestError.message
          : '게시글을 삭제하지 못했어요.',
      );
    } finally {
      deletePendingRef.current = false;
      setIsDeleting(false);
    }
  };

  return {
    posts,
    status,
    error,
    refresh,
    deletingPost,
    deleteError,
    isDeleting,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}
