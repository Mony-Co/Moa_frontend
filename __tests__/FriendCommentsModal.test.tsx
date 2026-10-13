import React from 'react';
import {fireEvent, render, waitFor} from '@testing-library/react-native';
import {FriendCommentsModal} from '../src/features/friend-feed/components/FriendCommentsModal';
import {
  createFriendComment, deleteFriendComment, fetchFriendComments, updateFriendComment,
} from '../src/features/friend-feed/api/friendCommentApi';
import {ApiError} from '../src/services/apiClient';

jest.mock('../src/features/friend-feed/api/friendCommentApi', () => ({
  createFriendComment: jest.fn(), deleteFriendComment: jest.fn(),
  fetchFriendComments: jest.fn(), updateFriendComment: jest.fn(),
}));

const fetchComments = jest.mocked(fetchFriendComments);
const createComment = jest.mocked(createFriendComment);
const updateComment = jest.mocked(updateFriendComment);
const deleteComment = jest.mocked(deleteFriendComment);
const ownComment = {
  id: '9', postId: '2', author: {id: '3', nickname: '나'}, authorOwned: true,
  content: '첫 댓글', createdAt: '2026-10-13T01:00:00Z', updatedAt: '2026-10-13T01:00:00Z',
};
const otherComment = {...ownComment, id: '10', author: {id: '4', nickname: '친구'}, authorOwned: false};

beforeEach(() => {
  fetchComments.mockReset(); createComment.mockReset(); updateComment.mockReset(); deleteComment.mockReset();
});

it('댓글 버튼 진입 후 빈 상태에서 작성하고 공백 댓글을 막는다', async () => {
  fetchComments.mockResolvedValueOnce([]);
  createComment.mockResolvedValueOnce(ownComment);
  const onCountChange = jest.fn();
  const view = await render(<FriendCommentsModal groupId="1" postId="2" userId="3" onClose={jest.fn()} onCountChange={onCountChange} />);
  await view.findByText('아직 댓글이 없어요. 첫 댓글을 남겨보세요.');
  await fireEvent.changeText(view.getByLabelText('댓글 입력'), '   ');
  expect(view.getByLabelText('댓글 등록').props.accessibilityState.disabled).toBe(true);
  await fireEvent.changeText(view.getByLabelText('댓글 입력'), '  첫 댓글  ');
  await fireEvent.press(view.getByLabelText('댓글 등록'));
  expect(createComment).toHaveBeenCalledTimes(1);
  expect(createComment).toHaveBeenCalledWith('1', '2', '첫 댓글');
  await view.findByText('첫 댓글');
  expect(onCountChange).toHaveBeenLastCalledWith(1);
});

it('내 댓글만 수정·삭제할 수 있고 삭제 확인 후 서버 결과를 반영한다', async () => {
  fetchComments.mockResolvedValueOnce([ownComment, otherComment]);
  updateComment.mockResolvedValueOnce({...ownComment, content: '수정한 댓글'});
  deleteComment.mockResolvedValueOnce(undefined);
  const view = await render(<FriendCommentsModal groupId="1" postId="2" userId="3" onClose={jest.fn()} onCountChange={jest.fn()} />);
  await waitFor(() => expect(view.getAllByText('첫 댓글')).toHaveLength(2));
  expect(view.getAllByText('수정')).toHaveLength(1);
  await fireEvent.press(view.getByLabelText('나 댓글 수정'));
  await fireEvent.changeText(view.getByLabelText('댓글 입력'), '수정한 댓글');
  await fireEvent.press(view.getByLabelText('댓글 수정 완료'));
  await view.findByText('수정한 댓글');
  await fireEvent.press(view.getByLabelText('나 댓글 삭제'));
  await fireEvent.press(view.getByLabelText('댓글 삭제 확인'));
  await waitFor(() => expect(view.queryByText('수정한 댓글')).toBeNull());
  expect(view.getByText('첫 댓글')).toBeOnTheScreen();
});

it('조회 실패를 표시하고 재시도한다', async () => {
  fetchComments.mockRejectedValueOnce(new Error('네트워크 오류')).mockResolvedValueOnce([]);
  const view = await render(<FriendCommentsModal groupId="1" postId="2" userId="3" onClose={jest.fn()} onCountChange={jest.fn()} />);
  await view.findByText('네트워크 오류');
  await fireEvent.press(view.getByLabelText('댓글 다시 시도'));
  await view.findByText('아직 댓글이 없어요. 첫 댓글을 남겨보세요.');
});

it('권한 거부 시 목록과 입력을 숨긴다', async () => {
  fetchComments.mockRejectedValueOnce(new ApiError(403, 'GROUP_ACCESS_DENIED', '그룹 접근 권한이 없습니다.'));
  const view = await render(<FriendCommentsModal groupId="1" postId="2" userId="3" onClose={jest.fn()} onCountChange={jest.fn()} />);
  await view.findByText('그룹 접근 권한이 없습니다.');
  expect(view.queryByLabelText('댓글 입력')).toBeNull();
});
