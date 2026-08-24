import React, {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  CURRENT_USER,
  INITIAL_GROUPS,
  INITIAL_POSTS,
  INITIAL_QUESTIONS,
} from '../data/mockData';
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
  currentTheme: ThemeMode;
  hasSelectedInitialTheme: boolean;
  activeTab: AppTab;
  groups: Group[];
  selectedGroup: Group | null;
  posts: Post[];
  questions: Question[];
  representativeEmotions: Record<string, RepresentativeEmotion>;
  loginForDevelopment: () => void;
  logout: () => void;
  selectInitialTheme: (theme: ThemeMode) => void;
  changeTheme: (theme: ThemeMode) => void;
  setActiveTab: (tab: AppTab) => void;
  selectGroup: (groupId: string) => void;
  addPost: (input: NewPostInput) => void;
  editingPersonalPost: Post | null;
  beginPersonalPostEdit: (post: Post) => void;
  clearPersonalPostEdit: () => void;
  toggleRepresentativeEmotion: (post: Post) => void;
  clearRepresentativeEmotion: (recordDate: string) => void;
  syncRepresentativeEmotions: (posts: Post[]) => void;
  toggleReaction: (postId: string, reaction: ReactionType) => void;
  createGroup: (name: string) => void;
  joinGroup: (inviteCode: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [currentTheme, setCurrentTheme] = useState<ThemeMode>('personal');
  const [hasSelectedInitialTheme, setHasSelectedInitialTheme] = useState(false);
  const [activeTab, setActiveTabState] = useState<AppTab>('feed');
  const [groups, setGroups] = useState<Group[]>(INITIAL_GROUPS);
  const [selectedGroupId, setSelectedGroupId] = useState(
    INITIAL_GROUPS[0]?.id ?? '',
  );
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [questions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [representativeEmotions, setRepresentativeEmotions] = useState<
    Record<string, RepresentativeEmotion>
  >({});
  const [editingPersonalPost, setEditingPersonalPost] = useState<Post | null>(
    null,
  );

  const selectedGroup =
    groups.find(group => group.id === selectedGroupId) ?? null;

  const loginForDevelopment = useCallback(() => {
    // 실제 서비스에서는 Kakao SDK 인가 코드를 서버로 전달한다.
    setUser(CURRENT_USER);
    setHasSelectedInitialTheme(false);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setHasSelectedInitialTheme(false);
    setEditingPersonalPost(null);
    setActiveTabState('feed');
  }, []);

  const selectInitialTheme = useCallback((theme: ThemeMode) => {
    setCurrentTheme(theme);
    setHasSelectedInitialTheme(true);
    setEditingPersonalPost(null);
    setActiveTabState('feed');
  }, []);

  const changeTheme = useCallback((theme: ThemeMode) => {
    setCurrentTheme(theme);
    setEditingPersonalPost(null);
    setActiveTabState('feed');
  }, []);

  const setActiveTab = useCallback(
    (tab: AppTab) => {
      if (
        (currentTheme === 'personal' && tab === 'group') ||
        (currentTheme === 'friends' && tab === 'stats')
      ) {
        return;
      }
      if (tab !== 'write') {
        setEditingPersonalPost(null);
      }
      setActiveTabState(tab);
    },
    [currentTheme],
  );

  const selectGroup = useCallback((groupId: string) => {
    setSelectedGroupId(groupId);
    setActiveTabState('feed');
  }, []);

  const addPost = useCallback(
    ({ emotion, content, tags }: NewPostInput) => {
      if (!user) {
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
    [currentTheme, selectedGroupId, user],
  );

  const beginPersonalPostEdit = useCallback((post: Post) => {
    if (post.type !== 'personal') {
      return;
    }
    setEditingPersonalPost(post);
    setActiveTabState('write');
  }, []);

  const clearPersonalPostEdit = useCallback(() => {
    setEditingPersonalPost(null);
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
    (name: string) => {
      if (!user || !name.trim()) {
        return;
      }
      const group: Group = {
        id: `group_${Date.now()}`,
        name: name.trim(),
        inviteCode: `MOA${Math.floor(100 + Math.random() * 900)}`,
        members: [user],
      };
      setGroups(current => [group, ...current]);
      setSelectedGroupId(group.id);
    },
    [user],
  );

  const joinGroup = useCallback(
    (inviteCode: string) => {
      if (!user) {
        return '로그인이 필요합니다.';
      }
      const target = groups.find(
        group => group.inviteCode === inviteCode.trim().toUpperCase(),
      );
      if (!target) {
        return '올바르지 않은 초대 코드입니다.';
      }
      if (target.members.some(member => member.id === user.id)) {
        return '이미 참여 중인 그룹입니다.';
      }
      if (target.members.length >= 5) {
        return '그룹 정원이 가득 찼습니다.';
      }
      setGroups(current =>
        current.map(group =>
          group.id === target.id
            ? { ...group, members: [...group.members, user] }
            : group,
        ),
      );
      setSelectedGroupId(target.id);
      return `${target.name}에 참여했습니다.`;
    },
    [groups, user],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      currentTheme,
      hasSelectedInitialTheme,
      activeTab,
      groups,
      selectedGroup,
      posts,
      questions,
      representativeEmotions,
      loginForDevelopment,
      logout,
      selectInitialTheme,
      changeTheme,
      setActiveTab,
      selectGroup,
      addPost,
      editingPersonalPost,
      beginPersonalPostEdit,
      clearPersonalPostEdit,
      toggleRepresentativeEmotion,
      clearRepresentativeEmotion,
      syncRepresentativeEmotions,
      toggleReaction,
      createGroup,
      joinGroup,
    }),
    [
      user,
      currentTheme,
      hasSelectedInitialTheme,
      activeTab,
      groups,
      selectedGroup,
      posts,
      questions,
      representativeEmotions,
      loginForDevelopment,
      logout,
      selectInitialTheme,
      changeTheme,
      setActiveTab,
      selectGroup,
      addPost,
      editingPersonalPost,
      beginPersonalPostEdit,
      clearPersonalPostEdit,
      toggleRepresentativeEmotion,
      clearRepresentativeEmotion,
      syncRepresentativeEmotions,
      toggleReaction,
      createGroup,
      joinGroup,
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
