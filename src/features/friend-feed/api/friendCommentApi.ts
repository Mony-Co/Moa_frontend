import {apiRequest} from '../../../services/apiClient';
import {User} from '../../../types';

interface CommentApiResponse {
  id: number;
  postId: number;
  author: {id: number; nickname: string; profileImageUrl: string | null};
  authorOwned: boolean;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface FriendComment {
  id: string;
  postId: string;
  author: User;
  authorOwned: boolean;
  content: string;
  createdAt: string;
  updatedAt: string;
}

function toComment(comment: CommentApiResponse): FriendComment {
  return {
    id: String(comment.id),
    postId: String(comment.postId),
    author: {
      id: String(comment.author.id),
      nickname: comment.author.nickname,
      profileImageUrl: comment.author.profileImageUrl ?? undefined,
    },
    authorOwned: comment.authorOwned,
    content: comment.content,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  };
}

function commentsPath(groupId: string, postId: string): string {
  return `/groups/${encodeURIComponent(groupId)}/posts/${encodeURIComponent(postId)}/comments`;
}

export async function fetchFriendComments(groupId: string, postId: string): Promise<FriendComment[]> {
  const response = await apiRequest<{comments: CommentApiResponse[]}>(commentsPath(groupId, postId));
  return response.comments.map(toComment);
}

export async function createFriendComment(groupId: string, postId: string, content: string): Promise<FriendComment> {
  const response = await apiRequest<CommentApiResponse>(commentsPath(groupId, postId), {
    method: 'POST', body: {content},
  });
  return toComment(response);
}

export async function updateFriendComment(groupId: string, postId: string, commentId: string, content: string): Promise<FriendComment> {
  const response = await apiRequest<CommentApiResponse>(`${commentsPath(groupId, postId)}/${encodeURIComponent(commentId)}`, {
    method: 'PATCH', body: {content},
  });
  return toComment(response);
}

export async function deleteFriendComment(groupId: string, postId: string, commentId: string): Promise<void> {
  await apiRequest<void>(`${commentsPath(groupId, postId)}/${encodeURIComponent(commentId)}`, {method: 'DELETE'});
}
