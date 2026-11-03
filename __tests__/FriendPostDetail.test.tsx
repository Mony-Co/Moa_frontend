import React from 'react';
import {fireEvent, render, waitFor} from '@testing-library/react-native';
import {FriendPostDetail} from '../src/features/friend-feed/components/FriendPostDetail';
import {Post} from '../src/types';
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
const post: Post = {
  id: '2', groupId: '1', type: 'friend_post', author: {id: '4', nickname: '친구'},
  emotion: 'joy', content: '친구가 남긴 글', tags: [], createdAt: '2026-10-13T00:00:00Z',
  reactions: {like: [], support: [], hug: []}, commentCount: 0,
};
const detail = (onCountChange = jest.fn(), onBack = jest.fn()) => (
  <FriendPostDetail groupId="1" post={post} userId="3" onBack={onBack} onCountChange={onCountChange} onReaction={jest.fn()} reactionPending={false} />
);

beforeEach(() => {
  fetchComments.mockReset(); createComment.mockReset(); updateComment.mockReset(); deleteComment.mockReset();
});

it('댓글 버튼 진입 후 빈 상태에서 작성하고 공백 댓글을 막는다', async () => {
  fetchComments.mockResolvedValueOnce([]);
  createComment.mockResolvedValueOnce(ownComment);
  const onCountChange = jest.fn();
  const view = await render(detail(onCountChange));
  expect(view.getByText('친구가 남긴 글')).toBeOnTheScreen();
  expect(view.getByText('피드 상세')).toBeOnTheScreen();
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
  const view = await render(detail());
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
  const view = await render(detail());
  await view.findByText('네트워크 오류');
  await fireEvent.press(view.getByLabelText('댓글 다시 시도'));
  await view.findByText('아직 댓글이 없어요. 첫 댓글을 남겨보세요.');
});

it('권한 거부 시 목록과 입력을 숨긴다', async () => {
  fetchComments.mockRejectedValueOnce(new ApiError(403, 'GROUP_ACCESS_DENIED', '그룹 접근 권한이 없습니다.'));
  const view = await render(detail());
  await view.findByText('그룹 접근 권한이 없습니다.');
  expect(view.queryByLabelText('댓글 입력')).toBeNull();
  expect(view.queryByText('친구가 남긴 글')).toBeNull();
});

it('뒤로 가기를 누르면 피드로 돌아간다', async () => {
  fetchComments.mockResolvedValueOnce([]);
  const onBack = jest.fn();
  const view = await render(detail(jest.fn(), onBack));
  await view.findByText('아직 댓글이 없어요. 첫 댓글을 남겨보세요.');
  fireEvent.press(view.getByLabelText('피드로 돌아가기'));
  expect(onBack).toHaveBeenCalledTimes(1);
});

it('상세 화면에서 공감 선택 창 밖을 누르면 창이 닫힌다', async () => {
  fetchComments.mockResolvedValueOnce([]);
  const view = await render(detail());
  await view.findByText('아직 댓글이 없어요. 첫 댓글을 남겨보세요.');

  await fireEvent.press(view.getByLabelText('공감 반응 선택'));
  expect(view.getByLabelText('좋아요 반응 선택')).toBeOnTheScreen();

  await fireEvent.press(view.getByLabelText('좋아요 반응 선택'));
  expect(view.queryByLabelText('좋아요 반응 선택')).toBeNull();
  await fireEvent.press(view.getByLabelText('공감 반응 선택'));

  await fireEvent(view.getByTestId('friend-post-detail'), 'touchStart');
  expect(view.queryByLabelText('좋아요 반응 선택')).toBeNull();
});
