import {EmotionType, Post} from '../types';
import {apiRequest} from './apiClient';

interface PersonalFeedApiResponse {
  startDate: string;
  endDate: string;
  posts: PersonalFeedPostApiResponse[];
}

interface PersonalFeedPostApiResponse {
  id: number;
  author: {
    id: number;
    nickname: string;
    profileImageUrl: string | null;
  };
  emotionCode: string;
  content: string | null;
  tags: string[];
  recordDate: string;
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

function toEmotionType(emotionCode: string): EmotionType {
  return emotionTypeByCode[emotionCode] ?? 'calm';
}

export async function fetchPersonalFeed(
  startDate: string,
  endDate: string,
): Promise<Post[]> {
  const response = await apiRequest<PersonalFeedApiResponse>(
    `/personal-feed?startDate=${startDate}&endDate=${endDate}`,
  );

  return response.posts.map(post => ({
    id: String(post.id),
    author: {
      id: String(post.author.id),
      nickname: post.author.nickname,
      profileImageUrl: post.author.profileImageUrl ?? undefined,
    },
    emotion: toEmotionType(post.emotionCode),
    content: post.content ?? undefined,
    tags: post.tags,
    createdAt: post.createdAt,
    recordDate: post.recordDate,
    type: 'personal',
    reactions: {like: [], support: [], hug: []},
  }));
}
