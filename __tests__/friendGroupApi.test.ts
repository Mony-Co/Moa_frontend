import {fetchFriendGroupFeed} from '../src/features/friend-feed/api/friendFeedApi';
import {
  createFriendGroup,
  fetchFriendGroups,
} from '../src/features/groups/api/groupApi';
import {apiRequest} from '../src/services/apiClient';

jest.mock('../src/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = jest.mocked(apiRequest);

describe('친구 그룹 API 변환', () => {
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

  it('그룹 피드 응답을 친구 게시물로 변환한다', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      groupId: 12,
      posts: [
        {
          id: 32,
          author: {id: 8, nickname: '도윤', profileImageUrl: null},
          emotionCode: 'JOY',
          content: '오늘의 공유 글',
          photoUrl: null,
          tags: ['산책'],
          createdAt: '2026-09-04T01:00:00Z',
        },
      ],
    });

    await expect(fetchFriendGroupFeed('12')).resolves.toEqual([
      {
        id: '32',
        author: {id: '8', nickname: '도윤', profileImageUrl: undefined},
        emotion: 'joy',
        content: '오늘의 공유 글',
        photoUrl: undefined,
        tags: ['산책'],
        createdAt: '2026-09-04T01:00:00Z',
        type: 'friend_post',
        groupId: '12',
        reactions: {like: [], support: [], hug: []},
      },
    ]);
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups/12/feed');
  });
});
