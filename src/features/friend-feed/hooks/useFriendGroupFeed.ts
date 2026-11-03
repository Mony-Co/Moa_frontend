import {useCallback, useEffect, useRef, useState} from 'react';
import {Post, ReactionType} from '../../../types';
import {ApiError} from '../../../services/apiClient';
import {deleteFriendPost, fetchFriendGroupFeed, selectFriendPostReaction} from '../api/friendFeedApi';
import {canManageFriendPost} from '../model/postPermissions';

export type FriendGroupFeedStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useFriendGroupFeed(
  groupId: string | undefined,
  userId?: string,
) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [status, setStatus] = useState<FriendGroupFeedStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deletingPost, setDeletingPost] = useState<Post | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reactionError, setReactionError] = useState<string | null>(null);
  const [reactionPendingPostId, setReactionPendingPostId] = useState<string | null>(null);
  const reactionPendingRef = useRef<{groupId: string; postId: string} | null>(null);
  const deletePendingRef = useRef(false);
  const refreshingGroupRef = useRef<string | null>(null);
  const activeGroupIdRef = useRef(groupId);
  activeGroupIdRef.current = groupId;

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
      const nextPosts = await fetchFriendGroupFeed(groupId);
      if (activeGroupIdRef.current !== groupId) {
        return;
      }
      setPosts(nextPosts);
      setStatus('ready');
    } catch (requestError) {
      if (activeGroupIdRef.current !== groupId) {
        return;
      }
      setPosts([]);
      setStatus('error');
      setError(
        requestError instanceof Error
          ? requestError.message
          : '그룹 피드를 불러오지 못했어요.',
      );
    }
  }, [groupId]);

  const refreshByPull = useCallback(async () => {
    if (
      !groupId ||
      status === 'loading' ||
      refreshingGroupRef.current === groupId
    ) {
      return;
    }

    refreshingGroupRef.current = groupId;
    setIsRefreshing(true);
    setError(null);
    try {
      const nextPosts = await fetchFriendGroupFeed(groupId);
      if (activeGroupIdRef.current !== groupId) {
        return;
      }
      setPosts(nextPosts);
      setStatus('ready');
    } catch (requestError) {
      if (activeGroupIdRef.current !== groupId) {
        return;
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : '그룹 피드를 새로고침하지 못했어요.',
      );
    } finally {
      if (refreshingGroupRef.current === groupId) {
        refreshingGroupRef.current = null;
        setIsRefreshing(false);
      }
    }
  }, [groupId, status]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    refreshingGroupRef.current = null;
    reactionPendingRef.current = null;
    setReactionPendingPostId(null);
    setReactionError(null);
    setIsRefreshing(false);
    setDeletingPost(null);
    setDeleteError(null);
  }, [groupId]);

  const selectReaction = useCallback(async (postId: string, reaction: ReactionType) => {
    if (!groupId || !userId || reactionPendingRef.current || !posts.some(post => post.id === postId && post.groupId === groupId)) {
      return;
    }
    const request = {groupId, postId};
    reactionPendingRef.current = request;
    setReactionPendingPostId(postId);
    setReactionError(null);
    try {
      const result = await selectFriendPostReaction(groupId, postId, reaction);
      if (activeGroupIdRef.current !== groupId) {
        return;
      }
      setPosts(current => current.map(post => post.id === postId && post.groupId === groupId
        ? {...post, reactionCounts: result.reactionCounts, myReactions: result.myReactions}
        : post));
    } catch (requestError) {
      if (activeGroupIdRef.current !== groupId) {
        return;
      }
      const message = requestError instanceof Error ? requestError.message : '공감을 저장하지 못했어요.';
      if (requestError instanceof ApiError && (requestError.status === 401 || requestError.status === 403)) {
        setPosts([]);
        setStatus('error');
        setError(message);
      } else {
        setReactionError(message);
      }
    } finally {
      if (reactionPendingRef.current === request) {
        reactionPendingRef.current = null;
        setReactionPendingPostId(null);
      }
    }
  }, [groupId, posts, userId]);

  const updateCommentCount = useCallback((postId: string, count: number) => {
    setPosts(current => current.map(post => post.id === postId && post.groupId === groupId
      ? {...post, commentCount: count}
      : post));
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
    refreshByPull,
    isRefreshing,
    deletingPost,
    deleteError,
    isDeleting,
    reactionError,
    reactionPendingPostId,
    selectReaction,
    updateCommentCount,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}
