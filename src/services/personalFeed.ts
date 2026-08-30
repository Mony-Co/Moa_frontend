import { EmotionType, Post } from '../types';
import { apiFormDataRequest, apiRequest } from './apiClient';
import { Platform } from 'react-native';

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
  photoUrl: string | null;
  tags: string[];
  recordDate: string;
  createdAt: string;
  representative: boolean;
}

const emotionTypeByCode: Record<string, EmotionType> = {
  JOY: 'joy',
  기쁨: 'joy',
  SADNESS: 'sadness',
  슬픔: 'sadness',
  ANGER: 'anger',
  화남: 'anger',
  ANXIETY: 'anxiety',
  불안: 'anxiety',
  CALM: 'calm',
  평온: 'calm',
  TIRED: 'tired',
  피곤: 'tired',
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
    photoUrl: post.photoUrl ?? undefined,
    tags: post.tags,
    createdAt: post.createdAt,
    recordDate: post.recordDate,
    representative: post.representative,
    type: 'personal',
    reactions: { like: [], support: [], hug: [] },
  }));
}

export async function fetchRecommendedPersonalTags(): Promise<string[]> {
  return apiRequest<string[]>('/personal-feed/tags/recommendations');
}

export interface PersonalPostUpdateInput {
  emotion: EmotionType;
  content: string;
  tags: string[];
}

export interface PersonalPostPhoto {
  uri: string;
  name: string;
  type: 'image/jpeg' | 'image/png' | 'image/webp';
}

interface PostPhotoUploadResponse {
  photoUrl: string;
}

export async function createPersonalPost(input: PersonalPostUpdateInput) {
  return apiRequest<number>('/personal-feed/posts', {
    method: 'POST',
    body: {
      emotionCode: input.emotion,
      content: input.content,
      tags: input.tags,
    },
  });
}

export async function updatePersonalPost(
  postId: string,
  input: PersonalPostUpdateInput,
) {
  await apiRequest<void>(`/personal-feed/posts/${postId}`, {
    method: 'PATCH',
    body: {
      emotionCode: input.emotion,
      content: input.content,
      tags: input.tags,
    },
  });
}

export async function uploadPersonalPostPhoto(
  postId: string,
  photo: PersonalPostPhoto,
): Promise<string> {
  const formData = new FormData();
  if (Platform.OS === 'web') {
    const response = await fetch(photo.uri);
    const file = await response.blob();
    formData.append('photo', file, photo.name);
  } else {
    formData.append('photo', {
      uri: photo.uri,
      name: photo.name,
      type: photo.type,
    } as unknown as Blob);
  }

  const response = await apiFormDataRequest<PostPhotoUploadResponse>(
    `/personal-feed/posts/${postId}/photo`,
    formData,
  );
  return response.photoUrl;
}

export async function deletePersonalPostPhoto(postId: string) {
  await apiRequest<void>(`/personal-feed/posts/${postId}/photo`, {
    method: 'DELETE',
  });
}

export async function selectRepresentativeEmotion(postId: string) {
  await apiRequest<void>(
    `/personal-feed/posts/${postId}/representative-emotion`,
    { method: 'PUT' },
  );
}

export async function clearRepresentativeEmotion(postId: string) {
  await apiRequest<void>(
    `/personal-feed/posts/${postId}/representative-emotion`,
    { method: 'DELETE' },
  );
}

export async function deletePersonalPost(postId: string) {
  await apiRequest<void>(`/personal-feed/posts/${postId}`, {
    method: 'DELETE',
  });
}
