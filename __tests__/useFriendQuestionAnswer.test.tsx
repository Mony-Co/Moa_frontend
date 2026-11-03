import {act, renderHook, waitFor} from '@testing-library/react-native';
import {useFriendQuestionAnswer} from '../src/features/friend-feed/hooks/useFriendQuestionAnswer';
import {createFriendQuestionAnswer} from '../src/features/friend-feed/api/friendQuestionApi';
import {ApiError} from '../src/services/apiClient';
import {QuestionAnswer} from '../src/types';

jest.mock('../src/features/friend-feed/api/friendQuestionApi', () => ({createFriendQuestionAnswer: jest.fn()}));
const mockedCreateAnswer = jest.mocked(createFriendQuestionAnswer);

describe('useFriendQuestionAnswer', () => {
  beforeEach(() => mockedCreateAnswer.mockReset());

  it('진행 중인 답변 요청은 중복 전송하지 않는다', async () => {
    let finish: (answer: QuestionAnswer) => void = () => undefined;
    mockedCreateAnswer.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    const onCreated = jest.fn().mockResolvedValue(undefined);
    const {result} = await renderHook(() => useFriendQuestionAnswer('12', '41', onCreated));
    let first: Promise<boolean> | undefined;
    await act(async () => {
      first = result.current.submit('답변');
      await result.current.submit('답변');
    });
    expect(mockedCreateAnswer).toHaveBeenCalledTimes(1);
    await act(async () => {
      finish({id: '1', author: {id: '8', nickname: '친구'}, content: '답변', createdAt: '2026-10-13T11:00:00Z'});
      await first;
    });
    expect(onCreated).toHaveBeenCalledTimes(1);
  });

  it.each([403, 409])('답변 상태 오류 %s에서 질문 목록을 다시 확인한다', async status => {
    mockedCreateAnswer.mockRejectedValueOnce(new ApiError(status, 'ANSWER_UNAVAILABLE', '답변할 수 없어요.'));
    const onCreated = jest.fn().mockResolvedValue(undefined);
    const {result} = await renderHook(() => useFriendQuestionAnswer('12', '41', onCreated));
    await act(async () => {
      expect(await result.current.submit('답변')).toBe(false);
    });
    await waitFor(() => expect(result.current.error).toBe('답변할 수 없어요.'));
    expect(onCreated).toHaveBeenCalledTimes(1);
  });
});
