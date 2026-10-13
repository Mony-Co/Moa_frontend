import {
  createFriendComment, deleteFriendComment, fetchFriendComments, updateFriendComment,
} from '../src/features/friend-feed/api/friendCommentApi';
import {apiRequest} from '../src/services/apiClient';

jest.mock('../src/services/apiClient', () => ({apiRequest: jest.fn()}));
const request = jest.mocked(apiRequest);
const response = {
  id: 9, postId: 2, author: {id: 3, nickname: '친구', profileImageUrl: null},
  authorOwned: true, content: '반가워요', createdAt: '2026-10-13T01:00:00Z', updatedAt: '2026-10-13T01:00:00Z',
};

beforeEach(() => request.mockReset());

it('댓글 목록을 화면 모델로 변환한다', async () => {
  request.mockResolvedValueOnce({comments: [response]});
  await expect(fetchFriendComments('1', '2')).resolves.toMatchObject([{
    id: '9', postId: '2', author: {id: '3'}, content: '반가워요',
  }]);
  expect(request).toHaveBeenCalledWith('/groups/1/posts/2/comments');
});

it('댓글 등록·수정·삭제 API에 올바른 요청을 보낸다', async () => {
  request.mockResolvedValueOnce(response).mockResolvedValueOnce(response).mockResolvedValueOnce(null);
  await createFriendComment('1', '2', '반가워요');
  await updateFriendComment('1', '2', '9', '수정');
  await deleteFriendComment('1', '2', '9');
  expect(request).toHaveBeenNthCalledWith(1, '/groups/1/posts/2/comments', {method: 'POST', body: {content: '반가워요'}});
  expect(request).toHaveBeenNthCalledWith(2, '/groups/1/posts/2/comments/9', {method: 'PATCH', body: {content: '수정'}});
  expect(request).toHaveBeenNthCalledWith(3, '/groups/1/posts/2/comments/9', {method: 'DELETE'});
});
