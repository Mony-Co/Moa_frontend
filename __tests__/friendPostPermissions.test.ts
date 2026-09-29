import {canManageFriendPost} from '../src/features/friend-feed/model/postPermissions';
import {Post} from '../src/types';

const post: Post = {
  id: 'post-1',
  author: {id: 'server-user-1', nickname: '나'},
  authorOwned: true,
  emotion: 'joy',
  content: '친구와 나누는 글',
  tags: [],
  createdAt: '2026-09-29T10:00:00Z',
  type: 'friend_post',
  groupId: 'group-1',
  reactions: {like: [], support: [], hug: []},
};

describe('canManageFriendPost', () => {
  it('로그인한 현재 그룹 작성자의 친구 글만 관리할 수 있다', () => {
    expect(canManageFriendPost(post, 'group-1', 'app-user')).toBe(true);
    expect(canManageFriendPost({...post, authorOwned: false}, 'group-1', 'app-user')).toBe(false);
    expect(canManageFriendPost({...post, authorOwned: undefined}, 'group-1', 'app-user')).toBe(false);
    expect(canManageFriendPost(post, 'group-2', 'app-user')).toBe(false);
    expect(canManageFriendPost(post, 'group-1', undefined)).toBe(false);
    expect(canManageFriendPost({...post, type: 'personal'}, 'group-1', 'app-user')).toBe(false);
  });
});
