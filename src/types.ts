export type ThemeMode = 'personal' | 'friends';
export type AppTab = 'feed' | 'write' | 'stats' | 'group';
export type EmotionType =
  | 'joy'
  | 'sadness'
  | 'anger'
  | 'anxiety'
  | 'calm'
  | 'tired';
export type ReactionType = 'like' | 'support' | 'hug';

export interface Emotion {
  type: EmotionType;
  label: string;
  emoji: string;
  color: string;
}

export interface User {
  id: string;
  nickname: string;
  profileImageUrl?: string;
}

export interface Group {
  id: string;
  name: string;
  inviteCode: string;
  members: User[];
}

export interface Post {
  id: string;
  author: User;
  authorOwned?: boolean;
  emotion: EmotionType;
  content?: string;
  photoUrl?: string;
  representative?: boolean;
  tags: string[];
  createdAt: string;
  recordDate?: string;
  type: 'personal' | 'friend_emotion' | 'friend_post';
  groupId?: string;
  reactions: Record<ReactionType, string[]>;
  reactionCounts?: Record<ReactionType, number>;
  myReactions?: ReactionType[];
  commentCount?: number;
}

export interface Question {
  id: string;
  groupId: string;
  asker: User;
  content: string;
  createdAt: string;
  recipientIds: string[];
  recipientNames?: string[];
  answerCount: number;
  answers?: QuestionAnswer[];
}

export interface QuestionAnswer {
  id: string;
  author: User;
  content: string;
  createdAt: string;
}
