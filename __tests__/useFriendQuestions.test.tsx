import {act, renderHook, waitFor} from '@testing-library/react-native';
import {createFriendQuestion, fetchFriendQuestions} from '../src/features/friend-feed/api/friendQuestionApi';
import {useFriendQuestions} from '../src/features/friend-feed/hooks/useFriendQuestions';
import {ApiError} from '../src/services/apiClient';
import {Question} from '../src/types';

jest.mock('../src/features/friend-feed/api/friendQuestionApi', () => ({
  createFriendQuestion: jest.fn(),
  fetchFriendQuestions: jest.fn(),
}));

const mockedCreateQuestion = jest.mocked(createFriendQuestion);
const mockedFetchQuestions = jest.mocked(fetchFriendQuestions);
const question: Question = {
  id: '41', groupId: '12', asker: {id: '7', nickname: '질문 작성자'},
  content: '오늘 어땠어?', createdAt: '2026-10-13T10:00:00Z',
  recipientIds: ['8'], recipientNames: ['받는 친구'], answerCount: 0,
};

describe('useFriendQuestions', () => {
  beforeEach(() => {
    mockedCreateQuestion.mockReset();
    mockedFetchQuestions.mockReset();
  });

  it('현재 그룹 질문을 불러오고 등록 성공 시 목록에 바로 표시한다', async () => {
    mockedFetchQuestions.mockResolvedValueOnce([]);
    mockedCreateQuestion.mockResolvedValueOnce(question);
    const {result} = await renderHook(() => useFriendQuestions('12', '7'));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    await act(async () => {
      await result.current.create('오늘 어땠어?', ['8']);
    });

    expect(mockedCreateQuestion).toHaveBeenCalledWith('12', '오늘 어땠어?', ['8']);
    expect(result.current.questions).toEqual([question]);
  });

  it('권한 거부 시 질문을 지우고 오류를 보여준다', async () => {
    mockedFetchQuestions.mockResolvedValueOnce([question]);
    mockedCreateQuestion.mockRejectedValueOnce(new ApiError(403, 'GROUP_ACCESS_DENIED', '그룹 접근 권한이 없습니다.'));
    const {result} = await renderHook(() => useFriendQuestions('12', '7'));
    await waitFor(() => expect(result.current.questions).toEqual([question]));

    await act(async () => {
      try {
        await result.current.create('질문', ['8']);
      } catch {
        // 오류는 모달에서 보여주고, 훅은 접근 권한이 사라진 목록을 비운다.
      }
    });

    expect(result.current.questions).toEqual([]);
    expect(result.current.status).toBe('error');
    expect(result.current.error).toBe('그룹 접근 권한이 없습니다.');
  });

  it('등록 요청이 진행 중이면 두 번째 요청을 보내지 않는다', async () => {
    let finishCreate: (question: Question) => void = () => undefined;
    mockedFetchQuestions.mockResolvedValueOnce([]);
    mockedCreateQuestion.mockImplementationOnce(() => new Promise<Question>(resolve => {
      finishCreate = resolve;
    }));
    const {result} = await renderHook(() => useFriendQuestions('12', '7'));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    let firstRequest: Promise<void> | undefined;
    await act(async () => {
      firstRequest = result.current.create('질문', ['8']);
      await result.current.create('질문', ['8']);
    });
    expect(mockedCreateQuestion).toHaveBeenCalledTimes(1);

    await act(async () => {
      finishCreate(question);
      await firstRequest;
    });
    expect(result.current.questions).toEqual([question]);
  });
});
