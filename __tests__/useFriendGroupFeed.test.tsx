import {act, renderHook, waitFor} from '@testing-library/react-native';
import {
  deleteFriendPost,
  fetchFriendGroupFeed,
  selectFriendPostReaction,
} from '../src/features/friend-feed/api/friendFeedApi';
import {useFriendGroupFeed} from '../src/features/friend-feed/hooks/useFriendGroupFeed';
import {ApiError} from '../src/services/apiClient';
import {Post} from '../src/types';

jest.mock('../src/features/friend-feed/api/friendFeedApi', () => ({
  deleteFriendPost: jest.fn(),
  fetchFriendGroupFeed: jest.fn(),
  selectFriendPostReaction: jest.fn(),
}));

const mockedDeleteFriendPost = jest.mocked(deleteFriendPost);
const mockedFetchFriendGroupFeed = jest.mocked(fetchFriendGroupFeed);
const mockedSelectFriendPostReaction = jest.mocked(selectFriendPostReaction);

const ownPost: Post = {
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

describe('useFriendGroupFeed 당겨서 새로고침', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetchFriendGroupFeed.mockResolvedValue([ownPost]);
  });

  it('새 글을 받는 동안 기존 목록을 유지하고 중복 요청을 막는다', async () => {
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));

    let resolveRefresh: (posts: Post[]) => void = () => undefined;
    mockedFetchFriendGroupFeed.mockImplementationOnce(
      () => new Promise<Post[]>(resolve => { resolveRefresh = resolve; }),
    );
    let refreshPromise: Promise<void> | undefined;
    await act(async () => {
      refreshPromise = view.result.current.refreshByPull();
      view.result.current.refreshByPull();
      await Promise.resolve();
    });

    expect(mockedFetchFriendGroupFeed).toHaveBeenCalledTimes(2);
    expect(view.result.current.isRefreshing).toBe(true);
    expect(view.result.current.posts).toEqual([ownPost]);
    expect(view.result.current.status).toBe('ready');

    const nextPost = {...ownPost, id: 'post-2'};
    await act(async () => {
      resolveRefresh([nextPost]);
      await refreshPromise;
    });

    expect(view.result.current.posts).toEqual([nextPost]);
    expect(view.result.current.isRefreshing).toBe(false);
  });

  it('새로고침 실패 시 기존 목록을 남기고 오류를 알린다', async () => {
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));
    mockedFetchFriendGroupFeed.mockRejectedValueOnce(new Error('네트워크 오류'));

    await act(async () => view.result.current.refreshByPull());

    expect(view.result.current.posts).toEqual([ownPost]);
    expect(view.result.current.status).toBe('ready');
    expect(view.result.current.error).toBe('네트워크 오류');
    expect(view.result.current.isRefreshing).toBe(false);

    const nextPost = {...ownPost, id: 'post-after-retry'};
    mockedFetchFriendGroupFeed.mockResolvedValueOnce([nextPost]);
    await act(async () => view.result.current.refreshByPull());
    expect(view.result.current.posts).toEqual([nextPost]);
    expect(view.result.current.error).toBeNull();
  });

  it('그룹을 바꾸면 이전 그룹의 늦은 새로고침 응답을 무시한다', async () => {
    const view = await renderHook(
      ({groupId}: {groupId: string}) => useFriendGroupFeed(groupId),
      {initialProps: {groupId: 'group-1'}},
    );
    await waitFor(() => expect(view.result.current.status).toBe('ready'));

    let resolveOldGroup: (posts: Post[]) => void = () => undefined;
    mockedFetchFriendGroupFeed.mockImplementationOnce(
      () => new Promise<Post[]>(resolve => { resolveOldGroup = resolve; }),
    );
    let oldRefresh: Promise<void> | undefined;
    await act(async () => {
      oldRefresh = view.result.current.refreshByPull();
      await Promise.resolve();
    });

    const nextGroupPost = {...ownPost, id: 'group-2-post', groupId: 'group-2'};
    mockedFetchFriendGroupFeed.mockResolvedValueOnce([nextGroupPost]);
    await act(async () => view.rerender({groupId: 'group-2'}));
    await waitFor(() => expect(view.result.current.posts).toEqual([nextGroupPost]));

    await act(async () => {
      resolveOldGroup([ownPost]);
      await oldRefresh;
    });
    expect(view.result.current.posts).toEqual([nextGroupPost]);
  });
});

describe('useFriendGroupFeed 글 삭제', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetchFriendGroupFeed.mockResolvedValue([ownPost]);
    mockedDeleteFriendPost.mockResolvedValue(undefined);
  });

  it('서버 삭제가 성공한 뒤에만 목록에서 글을 제거한다', async () => {
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));

    await act(() => view.result.current.requestDelete(ownPost));
    expect(view.result.current.deletingPost).toEqual(ownPost);
    await act(async () => view.result.current.confirmDelete());

    expect(mockedDeleteFriendPost).toHaveBeenCalledWith('group-1', 'post-1');
    expect(view.result.current.posts).toEqual([]);
    expect(view.result.current.deletingPost).toBeNull();
  });

  it('삭제 실패 시 글과 확인창을 유지하고 다시 시도할 수 있다', async () => {
    mockedDeleteFriendPost.mockRejectedValueOnce(new Error('네트워크 오류'));
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));

    await act(() => view.result.current.requestDelete(ownPost));
    await act(async () => view.result.current.confirmDelete());

    expect(view.result.current.posts).toEqual([ownPost]);
    expect(view.result.current.deletingPost).toEqual(ownPost);
    expect(view.result.current.deleteError).toBe('네트워크 오류');

    await act(async () => view.result.current.confirmDelete());
    expect(mockedDeleteFriendPost).toHaveBeenCalledTimes(2);
    expect(view.result.current.posts).toEqual([]);
  });

  it('작성자 권한 또는 그룹 접근이 없으면 삭제를 요청하지 않는다', async () => {
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));

    await act(() => view.result.current.requestDelete({...ownPost, authorOwned: false}));
    expect(view.result.current.deletingPost).toBeNull();
    await act(() => view.result.current.requestDelete({...ownPost, groupId: 'group-2'}));
    expect(view.result.current.deletingPost).toBeNull();
    await act(async () => view.result.current.confirmDelete());
    expect(mockedDeleteFriendPost).not.toHaveBeenCalled();
  });

  it('삭제 확인을 연속으로 눌러도 서버에는 한 번만 요청한다', async () => {
    let resolveDelete: () => void = () => undefined;
    mockedDeleteFriendPost.mockImplementationOnce(
      () => new Promise<void>(resolve => { resolveDelete = resolve; }),
    );
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));
    await act(() => view.result.current.requestDelete(ownPost));

    let firstDelete: Promise<void> | undefined;
    await act(() => {
      firstDelete = view.result.current.confirmDelete();
      view.result.current.confirmDelete();
    });
    expect(mockedDeleteFriendPost).toHaveBeenCalledTimes(1);
    await act(async () => {
      resolveDelete();
      await firstDelete;
    });
    expect(view.result.current.posts).toEqual([]);
  });
});

describe('useFriendGroupFeed 공감', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetchFriendGroupFeed.mockResolvedValue([ownPost]);
  });

  it('서버 저장이 끝난 뒤 선택과 반응 수를 표시하고 중복 요청을 막는다', async () => {
    let resolveReaction: (value: {myReactions: Array<'like' | 'support'>; reactionCounts: {like: number; support: number; hug: number}}) => void = () => undefined;
    mockedSelectFriendPostReaction.mockImplementationOnce(() => new Promise(resolve => { resolveReaction = resolve; }));
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));

    let firstRequest: Promise<void> | undefined;
    await act(() => {
      firstRequest = view.result.current.selectReaction('post-1', 'like');
      view.result.current.selectReaction('post-1', 'like');
    });
    expect(mockedSelectFriendPostReaction).toHaveBeenCalledTimes(1);
    expect(view.result.current.posts).toEqual([ownPost]);
    expect(view.result.current.reactionPendingPostId).toBe('post-1');

    await act(async () => {
      resolveReaction({myReactions: ['like', 'support'], reactionCounts: {like: 1, support: 1, hug: 0}});
      await firstRequest;
    });
    expect(view.result.current.posts[0].myReactions).toEqual(['like', 'support']);
    expect(view.result.current.posts[0].reactionCounts?.like).toBe(1);
    expect(view.result.current.reactionPendingPostId).toBeNull();
  });

  it('저장 실패 시 기존 표시를 유지하고 오류를 보여준다', async () => {
    mockedSelectFriendPostReaction.mockRejectedValueOnce(new Error('네트워크 오류'));
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));

    await act(async () => view.result.current.selectReaction('post-1', 'hug'));

    expect(view.result.current.posts).toEqual([ownPost]);
    expect(view.result.current.reactionError).toBe('네트워크 오류');
  });

  it('한 종류의 공감을 취소해도 다른 내 공감 표시는 유지한다', async () => {
    mockedFetchFriendGroupFeed.mockResolvedValueOnce([{
      ...ownPost,
      myReactions: ['like', 'support'],
      reactionCounts: {like: 1, support: 1, hug: 0},
    }]);
    mockedSelectFriendPostReaction.mockResolvedValueOnce({
      myReactions: ['like'],
      reactionCounts: {like: 1, support: 0, hug: 0},
    });
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));

    await act(async () => view.result.current.selectReaction('post-1', 'support'));

    expect(view.result.current.posts[0].myReactions).toEqual(['like']);
    expect(view.result.current.posts[0].reactionCounts).toEqual({like: 1, support: 0, hug: 0});
  });

  it('그룹 접근이 거부되면 피드를 비운다', async () => {
    mockedSelectFriendPostReaction.mockRejectedValueOnce(new ApiError(403, 'GROUP_ACCESS_DENIED', '접근 권한이 없습니다.'));
    const view = await renderHook(() => useFriendGroupFeed('group-1', 'app-user'));
    await waitFor(() => expect(view.result.current.status).toBe('ready'));

    await act(async () => view.result.current.selectReaction('post-1', 'hug'));

    expect(view.result.current.posts).toEqual([]);
    expect(view.result.current.status).toBe('error');
  });
});
