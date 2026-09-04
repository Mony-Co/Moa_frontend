import {apiRequest} from '../../../services/apiClient';
import {EmotionType, Post} from '../../../types';

interface GroupFeedApiResponse {
  groupId: number;
  posts: FriendPostApiResponse[];
}

interface FriendPostApiResponse {
  id: number;
  author: {
    id: number;
    nickname: string;
    profileImageUrl: string | null;
  };
  emotionCode: string | null;
  content: string | null;
  photoUrl: string | null;
  tags: string[];
  createdAt: string;
}

const emotionTypeByCode: Record<string, EmotionType> = {
  JOY: 'joy',
  SADNESS: 'sadness',
  ANGER: 'anger',
  ANXIETY: 'anxiety',
  CALM: 'calm',
  TIRED: 'tired',
};

function toEmotionType(emotionCode: string | null): EmotionType {
  return emotionCode ? emotionTypeByCode[emotionCode] ?? 'calm' : 'calm';
}

function toFriendPost(groupId: string, post: FriendPostApiResponse): Post {
  return {
    id: String(post.id),
    author: {
      id: String(post.author.id),
      nickname: post.author.nickname,
      profileImageUrl: post.author.profileImageUrl ?? undefined,
    },
    emotion: toEmotionType(post.emotionCode),
    content: post.content ?? undefined,
    photoUrl: post.photoUrl ?? undefined,
    tags: post.tags,
    createdAt: post.createdAt,
    type: post.content?.trim() ? 'friend_post' : 'friend_emotion',
    groupId,
    reactions: {like: [], support: [], hug: []},
  };
}

export async function fetchFriendGroupFeed(groupId: string): Promise<Post[]> {
  const response = await apiRequest<GroupFeedApiResponse>(
    `/groups/${encodeURIComponent(groupId)}/feed`,
  );

  return response.posts.map(post => toFriendPost(groupId, post));
}
