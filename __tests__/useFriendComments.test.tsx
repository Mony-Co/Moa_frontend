import {act, renderHook, waitFor} from '@testing-library/react-native';
import {useFriendComments} from '../src/features/friend-feed/hooks/useFriendComments';
import {createFriendComment, fetchFriendComments} from '../src/features/friend-feed/api/friendCommentApi';
import {ApiError} from '../src/services/apiClient';

jest.mock('../src/features/friend-feed/api/friendCommentApi', () => ({
  createFriendComment: jest.fn(), fetchFriendComments: jest.fn(),
  updateFriendComment: jest.fn(), deleteFriendComment: jest.fn(),
}));

const createComment = jest.mocked(createFriendComment);
const fetchComments = jest.mocked(fetchFriendComments);
const comment = {
  id: '9', postId: '2', author: {id: '3', nickname: '나'}, authorOwned: true,
  content: '반가워요', createdAt: '2026-10-13T01:00:00Z', updatedAt: '2026-10-13T01:00:00Z',
};

beforeEach(() => { createComment.mockReset(); fetchComments.mockReset(); });

it('등록 요청 중에는 중복 제출을 차단한다', async () => {
  fetchComments.mockResolvedValueOnce([]);
  let finish: (value: typeof comment) => void = () => undefined;
  createComment.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  const onCountChange = jest.fn();
  const {result} = await renderHook(() => useFriendComments('1', '2', onCountChange));
  await waitFor(() => expect(result.current.status).toBe('ready'));

  await act(async () => {
    const first = result.current.create('반가워요');
    const second = result.current.create('반가워요');
    expect(createComment).toHaveBeenCalledTimes(1);
    finish(comment);
    await Promise.all([first, second]);
  });
  expect(result.current.comments).toEqual([comment]);
});

it('댓글 등록 중 그룹 접근이 거부되면 목록과 작성 상태를 닫는다', async () => {
  fetchComments.mockResolvedValueOnce([comment]);
  createComment.mockRejectedValueOnce(new ApiError(403, 'GROUP_ACCESS_DENIED', '그룹 접근 권한이 없습니다.'));
  const onCountChange = jest.fn();
  const {result} = await renderHook(() => useFriendComments('1', '2', onCountChange));
  await waitFor(() => expect(result.current.status).toBe('ready'));
  await act(async () => { await result.current.create('두 번째 댓글'); });
  expect(result.current.status).toBe('denied');
  expect(result.current.comments).toEqual([]);
  expect(result.current.error).toBe('그룹 접근 권한이 없습니다.');
});
