import {
  createFriendPost,
  deleteFriendPost,
  deleteFriendPostPhoto,
  fetchRecommendedFriendTags,
  fetchFriendGroupFeed,
  selectFriendPostReaction,
  updateFriendPost,
} from '../src/features/friend-feed/api/friendFeedApi';
import {
  createFriendGroup,
  fetchFriendGroups,
  joinFriendGroup,
  leaveFriendGroup,
} from '../src/features/groups/api/groupApi';
import {apiRequest} from '../src/services/apiClient';

jest.mock('../src/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = jest.mocked(apiRequest);

describe('친구 그룹 API 변환', () => {
  beforeEach(() => mockedApiRequest.mockReset());

  it('그룹 목록 응답을 화면 모델로 변환한다', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      groups: [
        {
          id: 12,
          name: '모아 메이트',
          inviteCode: 'MOA104',
          members: [
            {
              id: 7,
              nickname: '은정',
              profileImageUrl: null,
            },
          ],
        },
      ],
    });

    await expect(fetchFriendGroups()).resolves.toEqual([
      {
        id: '12',
        name: '모아 메이트',
        inviteCode: 'MOA104',
        members: [{id: '7', nickname: '은정', profileImageUrl: undefined}],
      },
    ]);
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups');
  });

  it('그룹 생성 응답을 화면 모델로 변환한다', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      id: 13,
      name: '새 친구 그룹',
      inviteCode: 'MOA7K2P',
      members: [
        {
          id: 7,
          nickname: '은정',
          profileImageUrl: null,
        },
      ],
    });

    await expect(createFriendGroup('새 친구 그룹')).resolves.toEqual({
      id: '13',
      name: '새 친구 그룹',
      inviteCode: 'MOA7K2P',
      members: [{id: '7', nickname: '은정', profileImageUrl: undefined}],
    });
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups', {
      method: 'POST',
      body: {name: '새 친구 그룹'},
    });
  });

  it('초대 코드 가입 응답을 화면 모델로 변환한다', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      id: 14,
      name: '함께하는 친구들',
      inviteCode: 'MOA1A2B3',
      members: [
        {
          id: 7,
          nickname: '은정',
          profileImageUrl: null,
        },
      ],
    });

    await expect(joinFriendGroup(' moa1a2b3 ')).resolves.toEqual({
      id: '14',
      name: '함께하는 친구들',
      inviteCode: 'MOA1A2B3',
      members: [{id: '7', nickname: '은정', profileImageUrl: undefined}],
    });
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups/join', {
      method: 'POST',
      body: {inviteCode: 'moa1a2b3'},
    });
  });

  it('그룹 탈퇴 요청을 전송한다', async () => {
    mockedApiRequest.mockResolvedValueOnce(undefined);

    await expect(leaveFriendGroup('12')).resolves.toBeUndefined();
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups/12', {
      method: 'DELETE',
    });
  });

  it('그룹 피드 응답을 친구 게시물로 변환한다', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      groupId: 12,
      posts: [
        {
          id: 32,
          authorOwned: true,
          author: {id: 8, nickname: '도윤', profileImageUrl: null},
          emotionCode: 'JOY',
          content: '오늘의 공유 글',
          photoUrl: null,
          tags: ['산책'],
          reactionCount: 3,
          commentCount: 2,
          reactionCounts: {LIKE: 2, CHEER: 1},
          myReactionTypes: ['LIKE', 'CHEER'],
          createdAt: '2026-09-04T01:00:00Z',
        },
      ],
    });

    await expect(fetchFriendGroupFeed('12')).resolves.toEqual([
      {
        id: '32',
        authorOwned: true,
        author: {id: '8', nickname: '도윤', profileImageUrl: undefined},
        emotion: 'joy',
        content: '오늘의 공유 글',
        photoUrl: undefined,
        tags: ['산책'],
        createdAt: '2026-09-04T01:00:00Z',
        type: 'friend_post',
        groupId: '12',
        reactions: {like: [], support: [], hug: []},
        reactionCounts: {like: 2, support: 1, hug: 0},
        myReactions: ['like', 'support'],
        commentCount: 2,
      },
    ]);
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups/12/feed');
  });

  it('선택한 공감을 서버에 저장하고 현재 반응 수를 변환한다', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      postId: 32,
      myReactionTypes: ['LIKE', 'HUG'],
      reactionCount: 2,
      reactionCounts: {LIKE: 1, HUG: 1},
    });

    await expect(selectFriendPostReaction('12', '32', 'hug')).resolves.toEqual({
      myReactions: ['like', 'hug'],
      reactionCounts: {like: 1, support: 0, hug: 1},
    });
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups/12/posts/32/reaction', {
      method: 'POST',
      body: {reactionType: 'HUG'},
    });
  });

  it('친구 기록 작성 요청을 선택한 그룹으로 전송한다', async () => {
    mockedApiRequest.mockResolvedValueOnce(42);

    await expect(
      createFriendPost('12', {
        emotion: 'joy',
        content: '친구들과 나누는 오늘의 기록',
        tags: ['산책'],
      }),
    ).resolves.toBe(42);
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups/12/posts', {
      method: 'POST',
      body: {
        emotionCode: 'joy',
        content: '친구들과 나누는 오늘의 기록',
        tags: ['산책'],
      },
    });
  });

  it('내 그룹 공유 글의 수정·삭제와 사진 삭제를 해당 그룹 API로 요청한다', async () => {
    mockedApiRequest.mockResolvedValue(undefined);

    await updateFriendPost('12', '42', {
      emotion: 'sadness',
      content: '수정한 글',
      tags: ['산책'],
    });
    await deleteFriendPostPhoto('12', '42');
    await deleteFriendPost('12', '42');

    expect(mockedApiRequest).toHaveBeenNthCalledWith(1, '/groups/12/posts/42', {
      method: 'PATCH',
      body: {emotionCode: 'sadness', content: '수정한 글', tags: ['산책']},
    });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(
      2,
      '/groups/12/posts/42/photo',
      {method: 'DELETE'},
    );
    expect(mockedApiRequest).toHaveBeenNthCalledWith(3, '/groups/12/posts/42', {
      method: 'DELETE',
    });
  });

  it('친구 그룹에서 자주 사용한 태그를 조회한다', async () => {
    mockedApiRequest.mockResolvedValueOnce(['산책', '친구']);

    await expect(fetchRecommendedFriendTags('12')).resolves.toEqual([
      '산책',
      '친구',
    ]);
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/groups/12/tags/recommendations',
    );
  });
});
