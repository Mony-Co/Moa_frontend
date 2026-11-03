import {Platform} from 'react-native';
import {API_BASE_URL} from '../../../config/api';
import {apiFormDataRequest, apiRequest} from '../../../services/apiClient';
import {EmotionType, Post, ReactionType} from '../../../types';
import {PostPhoto} from '../../recording/model/photo';

interface GroupFeedApiResponse {
  groupId: number;
  posts: FriendPostApiResponse[];
}

interface FriendPostApiResponse {
  id: number;
  authorOwned: boolean;
  author: {
    id: number;
    nickname: string;
    profileImageUrl: string | null;
  };
  emotionCode: string | null;
  content: string | null;
  photoUrl: string | null;
  tags: string[];
  reactionCount: number;
  commentCount: number;
  reactionCounts: Partial<Record<ServerReactionType, number>>;
  myReactionTypes: ServerReactionType[];
  createdAt: string;
}

type ServerReactionType = 'LIKE' | 'CHEER' | 'HUG';

interface FriendPostReactionApiResponse {
  postId: number;
  myReactionTypes: ServerReactionType[];
  reactionCount: number;
  reactionCounts: Partial<Record<ServerReactionType, number>>;
}

export interface FriendPostReaction {
  myReactions: ReactionType[];
  reactionCounts: Record<ReactionType, number>;
}

const serverReactionType: Record<ReactionType, ServerReactionType> = {
  like: 'LIKE',
  support: 'CHEER',
  hug: 'HUG',
};

function toReactionType(type: ServerReactionType | null | undefined): ReactionType | undefined {
  if (type === 'LIKE') {
    return 'like';
  }
  if (type === 'CHEER') {
    return 'support';
  }
  return type === 'HUG' ? 'hug' : undefined;
}

function toReactionTypes(types: ServerReactionType[] = []): ReactionType[] {
  return types.map(toReactionType).filter((type): type is ReactionType => type !== undefined);
}

function toReactionCounts(counts: Partial<Record<ServerReactionType, number>> = {}): Record<ReactionType, number> {
  return {
    like: counts.LIKE ?? 0,
    support: counts.CHEER ?? 0,
    hug: counts.HUG ?? 0,
  };
}

export interface FriendPostInput {
  emotion: EmotionType;
  content: string;
  tags: string[];
}

interface PostPhotoUploadResponse {
  photoUrl: string;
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
    photoUrl: post.photoUrl ? resolvePhotoUrl(post.photoUrl) : undefined,
    tags: post.tags,
    createdAt: post.createdAt,
    type: post.content?.trim() ? 'friend_post' : 'friend_emotion',
    groupId,
    authorOwned: post.authorOwned === true,
    reactions: {like: [], support: [], hug: []},
    reactionCounts: toReactionCounts(post.reactionCounts),
    myReactions: toReactionTypes(post.myReactionTypes),
    commentCount: post.commentCount ?? 0,
  };
}

function resolvePhotoUrl(photoUrl: string): string {
  return photoUrl.startsWith('/') ? `${API_BASE_URL}${photoUrl}` : photoUrl;
}

export async function fetchFriendGroupFeed(groupId: string): Promise<Post[]> {
  const response = await apiRequest<GroupFeedApiResponse>(
    `/groups/${encodeURIComponent(groupId)}/feed`,
  );

  return response.posts.map(post => toFriendPost(groupId, post));
}

export async function selectFriendPostReaction(groupId: string, postId: string, reaction: ReactionType): Promise<FriendPostReaction> {
  const response = await apiRequest<FriendPostReactionApiResponse>(
    `/groups/${encodeURIComponent(groupId)}/posts/${encodeURIComponent(postId)}/reaction`,
    {method: 'POST', body: {reactionType: serverReactionType[reaction]}},
  );
  return {
    myReactions: toReactionTypes(response.myReactionTypes),
    reactionCounts: toReactionCounts(response.reactionCounts),
  };
}

export async function createFriendPost(
  groupId: string,
  input: FriendPostInput,
): Promise<number> {
  return apiRequest<number>(
    `/groups/${encodeURIComponent(groupId)}/posts`,
    {
      method: 'POST',
      body: {
        emotionCode: input.emotion,
        content: input.content,
        tags: input.tags,
      },
    },
  );
}

export async function updateFriendPost(
  groupId: string,
  postId: string,
  input: FriendPostInput,
): Promise<void> {
  await apiRequest<void>(
    `/groups/${encodeURIComponent(groupId)}/posts/${encodeURIComponent(postId)}`,
    {
      method: 'PATCH',
      body: {
        emotionCode: input.emotion,
        content: input.content,
        tags: input.tags,
      },
    },
  );
}

export async function deleteFriendPost(
  groupId: string,
  postId: string,
): Promise<void> {
  await apiRequest<void>(
    `/groups/${encodeURIComponent(groupId)}/posts/${encodeURIComponent(postId)}`,
    {method: 'DELETE'},
  );
}

export async function deleteFriendPostPhoto(
  groupId: string,
  postId: string,
): Promise<void> {
  await apiRequest<void>(
    `/groups/${encodeURIComponent(groupId)}/posts/${encodeURIComponent(postId)}/photo`,
    {method: 'DELETE'},
  );
}

export async function fetchRecommendedFriendTags(
  groupId: string,
): Promise<string[]> {
  return apiRequest<string[]>(
    `/groups/${encodeURIComponent(groupId)}/tags/recommendations`,
  );
}

export async function uploadFriendPostPhoto(
  groupId: string,
  postId: string,
  photo: PostPhoto,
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
    `/groups/${encodeURIComponent(groupId)}/posts/${encodeURIComponent(postId)}/photo`,
    formData,
  );
  return resolvePhotoUrl(response.photoUrl);
}
