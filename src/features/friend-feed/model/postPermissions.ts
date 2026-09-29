import {Post} from '../../../types';

export function canManageFriendPost(
  post: Post,
  groupId: string | undefined,
  userId: string | undefined,
): boolean {
  return Boolean(
    userId &&
      groupId &&
      post.groupId === groupId &&
      post.type !== 'personal' &&
      post.authorOwned === true,
  );
}
