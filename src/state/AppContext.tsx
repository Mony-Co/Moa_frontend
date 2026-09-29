import React, {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {useAuthSession, AuthStatus} from '../features/auth/hooks/useAuthSession';
import {
  AppTab,
  EmotionType,
  Group,
  Post,
  Question,
  ReactionType,
  ThemeMode,
  User,
} from '../types';
import {
  isTabAvailable,
  resolveThemeEntryTab,
} from '../features/app-shell/model/tabAvailability';
import {canManageFriendPost} from '../features/friend-feed/model/postPermissions';
import {
  createFriendGroup,
  fetchFriendGroups,
  joinFriendGroup,
  leaveFriendGroup,
} from '../features/groups/api/groupApi';

type FriendGroupsStatus = 'idle' | 'loading' | 'ready' | 'error';

interface NewPostInput {
  emotion: EmotionType;
  content: string;
  tags: string[];
}

export interface RepresentativeEmotion {
  postId: string;
  emotion: EmotionType;
}

interface AppContextValue {
  user: User | null;
  authStatus: AuthStatus;
  authError: string | null;
  currentTheme: ThemeMode;
  hasSelectedInitialTheme: boolean;
  activeTab: AppTab;
  groups: Group[];
  friendGroupsStatus: FriendGroupsStatus;
  friendGroupsError: string | null;
  selectedGroup: Group | null;
  posts: Post[];
  questions: Question[];
  representativeEmotions: Record<string, RepresentativeEmotion>;
  loginWithKakao: () => Promise<void>;
  logout: () => Promise<void>;
  selectInitialTheme: (theme: ThemeMode) => void;
  changeTheme: (theme: ThemeMode) => void;
  setActiveTab: (tab: AppTab) => void;
  selectGroup: (groupId: string) => void;
  refreshFriendGroups: () => Promise<void>;
  addPost: (input: NewPostInput) => void;
  editingPersonalPost: Post | null;
  beginPersonalPostEdit: (post: Post) => void;
  clearPersonalPostEdit: () => void;
  editingFriendPost: Post | null;
  beginFriendPostEdit: (post: Post) => void;
  clearFriendPostEdit: () => void;
  toggleRepresentativeEmotion: (post: Post) => void;
  clearRepresentativeEmotion: (recordDate: string) => void;
  syncRepresentativeEmotions: (posts: Post[]) => void;
  toggleReaction: (postId: string, reaction: ReactionType) => void;
  createGroup: (name: string) => Promise<void>;
  joinGroup: (inviteCode: string) => Promise<Group>;
  leaveGroup: (groupId: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const {user, authStatus, authError, loginWithKakao, logout: signOut} = useAuthSession();
  const [currentTheme, setCurrentTheme] = useState<ThemeMode>('personal');
  const [hasSelectedInitialTheme, setHasSelectedInitialTheme] = useState(false);
  const [activeTab, setActiveTabState] = useState<AppTab>('feed');
  const [groups, setGroups] = useState<Group[]>([]);
  const [friendGroupsStatus, setFriendGroupsStatus] =
    useState<FriendGroupsStatus>('idle');
  const [friendGroupsError, setFriendGroupsError] = useState<string | null>(
    null,
  );
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [questions] = useState<Question[]>([]);
  const [representativeEmotions, setRepresentativeEmotions] = useState<
    Record<string, RepresentativeEmotion>
  >({});
  const [editingPersonalPost, setEditingPersonalPost] = useState<Post | null>(
    null,
  );
  const [editingFriendPost, setEditingFriendPost] = useState<Post | null>(null);

  const selectedGroup =
    groups.find(group => group.id === selectedGroupId) ?? null;
  const hasFriendGroup = selectedGroup !== null;
  const hasResolvedFriendGroups =
    friendGroupsStatus === 'ready' || friendGroupsStatus === 'error';

  const refreshFriendGroups = useCallback(async () => {
    setFriendGroupsStatus('loading');
    setFriendGroupsError(null);
    try {
      const nextGroups = await fetchFriendGroups();
      setGroups(nextGroups);
      setSelectedGroupId(currentGroupId => {
        if (nextGroups.length === 1) {
          return nextGroups[0].id;
        }
        return nextGroups.some(group => group.id === currentGroupId)
          ? currentGroupId
          : '';
      });
      setFriendGroupsStatus('ready');
    } catch (requestError) {
      setGroups([]);
      setSelectedGroupId('');
      setFriendGroupsStatus('error');
      setFriendGroupsError(
        requestError instanceof Error
          ? requestError.message
          : '그룹 목록을 불러오지 못했어요.',
      );
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setGroups([]);
      setSelectedGroupId('');
      setFriendGroupsStatus('idle');
      setFriendGroupsError(null);
      return;
    }
    refreshFriendGroups();
  }, [refreshFriendGroups, user]);

  useEffect(() => {
    if (
      currentTheme === 'friends' &&
      friendGroupsStatus === 'ready' &&
      !hasFriendGroup
    ) {
      setActiveTabState('group');
    }
  }, [currentTheme, friendGroupsStatus, hasFriendGroup]);

  const logout = useCallback(async () => {
    await signOut();
    setHasSelectedInitialTheme(false);
    setEditingPersonalPost(null);
    setEditingFriendPost(null);
    setActiveTabState('feed');
  }, [signOut]);

  const selectInitialTheme = useCallback(
    (theme: ThemeMode) => {
      setCurrentTheme(theme);
      setHasSelectedInitialTheme(true);
      setEditingPersonalPost(null);
      setEditingFriendPost(null);
      setActiveTabState(
        resolveThemeEntryTab(
          theme,
          hasResolvedFriendGroups ? hasFriendGroup : true,
        ),
      );
    },
    [hasFriendGroup, hasResolvedFriendGroups],
  );

  const changeTheme = useCallback(
    (theme: ThemeMode) => {
      setCurrentTheme(theme);
      setEditingPersonalPost(null);
      setEditingFriendPost(null);
      setActiveTabState(
        resolveThemeEntryTab(
          theme,
          hasResolvedFriendGroups ? hasFriendGroup : true,
        ),
      );
    },
    [hasFriendGroup, hasResolvedFriendGroups],
  );

  const setActiveTab = useCallback(
    (tab: AppTab) => {
      if (!isTabAvailable(currentTheme, hasFriendGroup, tab)) {
        return;
      }
      if (tab !== 'write') {
        setEditingPersonalPost(null);
        setEditingFriendPost(null);
      }
      setActiveTabState(tab);
    },
    [currentTheme, hasFriendGroup],
  );

  const selectGroup = useCallback((groupId: string) => {
    setSelectedGroupId(groupId);
    setEditingFriendPost(null);
    setActiveTabState('feed');
  }, []);

  const addPost = useCallback(
    ({ emotion, content, tags }: NewPostInput) => {
      if (!user || (currentTheme === 'friends' && !selectedGroup)) {
        return;
      }
      const isPersonal = currentTheme === 'personal';
      const nextPost: Post = {
        id: `post_${Date.now()}`,
        author: user,
        emotion,
        content: content.trim() || undefined,
        tags,
        createdAt: new Date().toISOString(),
        type: isPersonal
          ? 'personal'
          : content.trim()
          ? 'friend_post'
          : 'friend_emotion',
        groupId: isPersonal ? undefined : selectedGroupId,
        reactions: { like: [], support: [], hug: [] },
      };
      setPosts(current => [nextPost, ...current]);
      setActiveTabState('feed');
    },
    [currentTheme, selectedGroup, selectedGroupId, user],
  );

  const beginPersonalPostEdit = useCallback((post: Post) => {
    if (post.type !== 'personal') {
      return;
    }
    setEditingPersonalPost(post);
    setEditingFriendPost(null);
    setActiveTabState('write');
  }, []);

  const clearPersonalPostEdit = useCallback(() => {
    setEditingPersonalPost(null);
  }, []);

  const beginFriendPostEdit = useCallback((post: Post) => {
    if (!canManageFriendPost(post, selectedGroup?.id, user?.id)) {
      return;
    }
    setEditingPersonalPost(null);
    setEditingFriendPost(post);
    setActiveTabState('write');
  }, [selectedGroup?.id, user?.id]);

  const clearFriendPostEdit = useCallback(() => {
    setEditingFriendPost(null);
  }, []);

  const toggleRepresentativeEmotion = useCallback((post: Post) => {
    if (post.type !== 'personal') {
      return;
    }
    const recordDate = (post.recordDate ?? post.createdAt).slice(0, 10);
    setRepresentativeEmotions(current => {
      if (current[recordDate]?.postId === post.id) {
        const remainingEmotions = { ...current };
        delete remainingEmotions[recordDate];
        return remainingEmotions;
      }
      return {
        ...current,
        [recordDate]: { postId: post.id, emotion: post.emotion },
      };
    });
  }, []);

  const clearRepresentativeEmotion = useCallback((recordDate: string) => {
    setRepresentativeEmotions(current => {
      if (!current[recordDate]) {
        return current;
      }
      const remainingEmotions = { ...current };
      delete remainingEmotions[recordDate];
      return remainingEmotions;
    });
  }, []);

  const syncRepresentativeEmotions = useCallback((nextPosts: Post[]) => {
    const nextRepresentativeEmotions = nextPosts.reduce<
      Record<string, RepresentativeEmotion>
    >((current, post) => {
      if (!post.representative || post.type !== 'personal') {
        return current;
      }
      const recordDate = (post.recordDate ?? post.createdAt).slice(0, 10);
      current[recordDate] = { postId: post.id, emotion: post.emotion };
      return current;
    }, {});
    setRepresentativeEmotions(nextRepresentativeEmotions);
  }, []);

  const toggleReaction = useCallback(
    (postId: string, reaction: ReactionType) => {
      if (!user) {
        return;
      }
      setPosts(current =>
        current.map(post => {
          if (post.id !== postId) {
            return post;
          }
          const nextReactions: Post['reactions'] = {
            like: post.reactions.like.filter(id => id !== user.id),
            support: post.reactions.support.filter(id => id !== user.id),
            hug: post.reactions.hug.filter(id => id !== user.id),
          };
          if (!post.reactions[reaction].includes(user.id)) {
            nextReactions[reaction] = [...nextReactions[reaction], user.id];
          }
          return { ...post, reactions: nextReactions };
        }),
      );
    },
    [user],
  );

  const createGroup = useCallback(
    async (name: string) => {
      if (!user) {
        throw new Error('로그인이 필요합니다.');
      }
      const group = await createFriendGroup(name.trim());
      setGroups(current => [group, ...current.filter(item => item.id !== group.id)]);
      setSelectedGroupId(group.id);
      setFriendGroupsStatus('ready');
      setFriendGroupsError(null);
    },
    [user],
  );

  const joinGroup = useCallback(
    async (inviteCode: string) => {
      if (!user) {
        throw new Error('로그인이 필요합니다.');
      }
      const group = await joinFriendGroup(inviteCode);
      setGroups(current =>
        [group, ...current.filter(currentGroup => currentGroup.id !== group.id)],
      );
      setSelectedGroupId(group.id);
      setFriendGroupsStatus('ready');
      setFriendGroupsError(null);
      return group;
    },
    [user],
  );

  const leaveGroup = useCallback(
    async (groupId: string) => {
      if (!user) {
        throw new Error('로그인이 필요합니다.');
      }
      await leaveFriendGroup(groupId);
      const nextGroups = groups.filter(group => group.id !== groupId);
      setGroups(nextGroups);
      setEditingFriendPost(null);
      setSelectedGroupId(currentGroupId =>
        currentGroupId === groupId ? nextGroups[0]?.id ?? '' : currentGroupId,
      );
      setFriendGroupsStatus('ready');
      setFriendGroupsError(null);
    },
    [groups, user],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      authStatus,
      authError,
      currentTheme,
      hasSelectedInitialTheme,
      activeTab,
      groups,
      friendGroupsStatus,
      friendGroupsError,
      selectedGroup,
      posts,
      questions,
      representativeEmotions,
      loginWithKakao,
      logout,
      selectInitialTheme,
      changeTheme,
      setActiveTab,
      selectGroup,
      refreshFriendGroups,
      addPost,
      editingPersonalPost,
      beginPersonalPostEdit,
      clearPersonalPostEdit,
      editingFriendPost,
      beginFriendPostEdit,
      clearFriendPostEdit,
      toggleRepresentativeEmotion,
      clearRepresentativeEmotion,
      syncRepresentativeEmotions,
      toggleReaction,
      createGroup,
      joinGroup,
      leaveGroup,
    }),
    [
      user,
      authStatus,
      authError,
      currentTheme,
      hasSelectedInitialTheme,
      activeTab,
      groups,
      friendGroupsStatus,
      friendGroupsError,
      selectedGroup,
      posts,
      questions,
      representativeEmotions,
      loginWithKakao,
      logout,
      selectInitialTheme,
      changeTheme,
      setActiveTab,
      selectGroup,
      refreshFriendGroups,
      addPost,
      editingPersonalPost,
      beginPersonalPostEdit,
      clearPersonalPostEdit,
      editingFriendPost,
      beginFriendPostEdit,
      clearFriendPostEdit,
      toggleRepresentativeEmotion,
      clearRepresentativeEmotion,
      syncRepresentativeEmotions,
      toggleReaction,
      createGroup,
      joinGroup,
      leaveGroup,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp은 AppProvider 내부에서 사용해야 합니다.');
  }
  return context;
}
