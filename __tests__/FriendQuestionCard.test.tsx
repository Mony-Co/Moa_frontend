import React from 'react';
import {fireEvent, render, waitFor, within} from '@testing-library/react-native';
import {FriendQuestionCard} from '../src/features/friend-feed/components/FriendQuestionCard';
import {createFriendQuestionAnswer} from '../src/features/friend-feed/api/friendQuestionApi';
import {Question} from '../src/types';

jest.mock('../src/features/friend-feed/api/friendQuestionApi', () => ({createFriendQuestionAnswer: jest.fn()}));
const mockedCreateAnswer = jest.mocked(createFriendQuestionAnswer);

const question: Question = {
  id: '41', groupId: '12', asker: {id: '7', nickname: '질문자'},
  content: '오늘 어땠어?', createdAt: '2026-10-13T10:00:00Z',
  recipientIds: ['8', '9'], recipientNames: ['친구 하나', '친구 둘'], answerCount: 2,
  answers: [
    {id: '1', author: {id: '8', nickname: '친구 하나'}, content: '첫 답변', createdAt: '2026-10-13T11:00:00Z'},
    {id: '2', author: {id: '9', nickname: '친구 둘'}, content: '다음 답변', createdAt: '2026-10-13T12:00:00Z'},
  ],
};

describe('FriendQuestionCard', () => {
  beforeEach(() => mockedCreateAnswer.mockReset());

  it('답변을 한 장씩 넘기며 현재 페이지를 표시한다', async () => {
    const view = await render(<FriendQuestionCard question={question} currentUserId="7" onRefresh={jest.fn()} />);
    const recipients = within(view.getByTestId('question-recipients-41'));
    expect(recipients.getByText('받는 사람:')).toBeOnTheScreen();
    expect(recipients.getByText('친구 하나')).toBeOnTheScreen();
    expect(recipients.getByText('친구 둘')).toBeOnTheScreen();
    await fireEvent(view.getByTestId('answer-viewport-41'), 'layout', {nativeEvent: {layout: {width: 280}}});
    expect(view.getByText('1/2')).toBeOnTheScreen();
    await fireEvent.press(view.getByLabelText('다음 답변'));
    expect(view.getByText('2/2')).toBeOnTheScreen();
    await fireEvent(view.getByTestId('answer-carousel-41'), 'momentumScrollEnd', {nativeEvent: {contentOffset: {x: 0}}});
    expect(view.getByText('1/2')).toBeOnTheScreen();
    expect(view.getByLabelText('답변 보내기')).toBeOnTheScreen();
  });

  it('질문자는 받는 사람에 없어도 한 번 답변할 수 있다', async () => {
    const unanswered = {...question, answerCount: 0, answers: []};
    mockedCreateAnswer.mockResolvedValueOnce({id: '3', author: {id: '7', nickname: '질문자'},
      content: '나의 답변', createdAt: '2026-10-13T13:00:00Z'});
    const onRefresh = jest.fn().mockResolvedValue(undefined);
    const view = await render(<FriendQuestionCard question={unanswered} currentUserId="7" onRefresh={onRefresh} />);
    const recipients = within(view.getByTestId('question-recipients-41'));
    expect(recipients.queryByText('질문자')).toBeNull();
    await fireEvent.changeText(view.getByLabelText('질문 답변 입력'), '나의 답변');
    await fireEvent.press(view.getByLabelText('답변 보내기'));
    expect(mockedCreateAnswer).toHaveBeenCalledWith('12', '41', '나의 답변');
    await waitFor(() => expect(onRefresh).toHaveBeenCalledTimes(1));

    await view.rerender(<FriendQuestionCard question={{...unanswered, answerCount: 1, answers: [{
      id: '3', author: {id: '7', nickname: '질문자'}, content: '나의 답변', createdAt: '2026-10-13T13:00:00Z',
    }]}} currentUserId="7" onRefresh={onRefresh} />);
    expect(view.queryByLabelText('답변 보내기')).toBeNull();
  });

  it('지정된 미답변자만 답변을 보낸다', async () => {
    const unanswered = {...question, answerCount: 0, answers: []};
    const onRefresh = jest.fn().mockResolvedValue(undefined);
    mockedCreateAnswer.mockResolvedValueOnce({id: '3', author: {id: '8', nickname: '친구 하나'},
      content: '좋은 하루', createdAt: '2026-10-13T13:00:00Z'});
    const view = await render(<FriendQuestionCard question={unanswered} currentUserId="8" onRefresh={onRefresh} />);
    await fireEvent.changeText(view.getByLabelText('질문 답변 입력'), '  좋은 하루  ');
    await fireEvent.press(view.getByLabelText('답변 보내기'));
    expect(mockedCreateAnswer).toHaveBeenCalledTimes(1);
    expect(mockedCreateAnswer).toHaveBeenCalledWith('12', '41', '  좋은 하루  ');
    await waitFor(() => expect(onRefresh).toHaveBeenCalledTimes(1));
    expect(view.getByLabelText('질문 답변 입력')).toHaveProp('value', '');
  });
});
