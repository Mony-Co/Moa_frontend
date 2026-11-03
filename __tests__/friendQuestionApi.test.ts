import {createFriendQuestion, createFriendQuestionAnswer, fetchFriendQuestions} from '../src/features/friend-feed/api/friendQuestionApi';
import {apiRequest} from '../src/services/apiClient';

jest.mock('../src/services/apiClient', () => ({apiRequest: jest.fn()}));

const mockedApiRequest = jest.mocked(apiRequest);
const serverQuestion = {
  id: 41,
  groupId: 12,
  asker: {id: 7, nickname: '질문 작성자', profileImageUrl: null},
  content: '오늘 어땠어?',
  createdAt: '2026-10-13T10:00:00Z',
  recipients: [{id: 8, nickname: '받는 친구'}],
  answerCount: 0,
};

describe('친구 질문 API', () => {
  beforeEach(() => mockedApiRequest.mockReset());

  it('그룹 질문을 등록하고 서버 응답을 화면 모델로 변환한다', async () => {
    mockedApiRequest.mockResolvedValueOnce(serverQuestion);

    await expect(createFriendQuestion('12', '  오늘 어땠어?  ', ['8'])).resolves.toMatchObject({
      id: '41', groupId: '12', content: '오늘 어땠어?', recipientIds: ['8'], recipientNames: ['받는 친구'],
    });
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups/12/questions', {
      method: 'POST', body: {content: '오늘 어땠어?', recipientIds: [8]},
    });
  });

  it('현재 그룹의 질문 목록을 변환한다', async () => {
    mockedApiRequest.mockResolvedValueOnce({questions: [{...serverQuestion, answerCount: 1, answers: [{
      id: 15, author: {id: 8, nickname: '받는 친구', profileImageUrl: null},
      content: '좋아요', createdAt: '2026-10-13T11:00:00Z',
    }]}]});

    await expect(fetchFriendQuestions('12')).resolves.toMatchObject([{
      id: '41', asker: {id: '7', nickname: '질문 작성자'}, recipientIds: ['8'],
      answers: [{id: '15', author: {id: '8'}, content: '좋아요'}],
    }]);
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups/12/questions');
  });

  it('답변을 등록하고 응답을 변환한다', async () => {
    mockedApiRequest.mockResolvedValueOnce({id: 15, author: {id: 8, nickname: '받는 친구', profileImageUrl: null},
      content: '좋아요', createdAt: '2026-10-13T11:00:00Z'});
    await expect(createFriendQuestionAnswer('12', '41', '  좋아요  ')).resolves.toMatchObject({id: '15', content: '좋아요'});
    expect(mockedApiRequest).toHaveBeenCalledWith('/groups/12/questions/41/answers', {
      method: 'POST', body: {content: '좋아요'},
    });
  });
});
