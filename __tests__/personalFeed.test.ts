import {
  clearRepresentativeEmotion,
  fetchPersonalFeed,
  fetchRecommendedPersonalTags,
  selectRepresentativeEmotion,
} from '../src/services/personalFeed';
import { apiRequest } from '../src/services/apiClient';

jest.mock('../src/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = jest.mocked(apiRequest);

describe('fetchPersonalFeed', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
  });

  it('서버의 한국어 감정명을 앱 감정 타입으로 변환한다', async () => {
    mockedApiRequest.mockResolvedValue({
      startDate: '2026-08-19',
      endDate: '2026-08-24',
      posts: [
        createApiPost(1, '기쁨'),
        createApiPost(2, '슬픔'),
        createApiPost(3, '화남'),
        createApiPost(4, '불안'),
        createApiPost(5, '평온'),
        createApiPost(6, '피곤'),
      ],
    });

    const posts = await fetchPersonalFeed('2026-08-19', '2026-08-24');

    expect(posts.map(post => post.emotion)).toEqual([
      'joy',
      'sadness',
      'anger',
      'anxiety',
      'calm',
      'tired',
    ]);
  });

  it('대표 감정 지정과 해제 요청을 서버로 보낸다', async () => {
    mockedApiRequest.mockResolvedValue(undefined);

    await selectRepresentativeEmotion('12');
    await clearRepresentativeEmotion('12');

    expect(mockedApiRequest).toHaveBeenNthCalledWith(
      1,
      '/personal-feed/posts/12/representative-emotion',
      { method: 'PUT' },
    );
    expect(mockedApiRequest).toHaveBeenNthCalledWith(
      2,
      '/personal-feed/posts/12/representative-emotion',
      { method: 'DELETE' },
    );
  });

  it('개인 기록의 추천 태그를 요청한다', async () => {
    mockedApiRequest.mockResolvedValue(['산책', '일상']);

    await expect(fetchRecommendedPersonalTags()).resolves.toEqual(['산책', '일상']);
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/personal-feed/tags/recommendations',
    );
  });
});

function createApiPost(id: number, emotionCode: string) {
  return {
    id,
    author: { id: 1, nickname: '개발용 은정', profileImageUrl: null },
    emotionCode,
    content: '개발용 기록',
    tags: [],
    recordDate: '2026-08-24',
    createdAt: '2026-08-24T09:00:00Z',
  };
}
