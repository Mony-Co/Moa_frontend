import {countQuestionsForRecipient} from '../src/features/friend-feed/model/questionCount';
import {Question} from '../src/types';

const questions: Question[] = [
  {
    id: 'for-me',
    groupId: 'group_1',
    asker: {id: 'friend_1', nickname: '친구'},
    content: '질문 1',
    createdAt: '2026-08-13T10:00:00+09:00',
    recipientIds: ['me', 'friend_2'],
    answerCount: 0,
  },
  {
    id: 'for-friend',
    groupId: 'group_1',
    asker: {id: 'friend_1', nickname: '친구'},
    content: '질문 2',
    createdAt: '2026-08-13T11:00:00+09:00',
    recipientIds: ['friend_2'],
    answerCount: 0,
  },
  {
    id: 'other-group',
    groupId: 'group_2',
    asker: {id: 'friend_1', nickname: '친구'},
    content: '질문 3',
    createdAt: '2026-08-13T12:00:00+09:00',
    recipientIds: ['me'],
    answerCount: 0,
  },
];

describe('countQuestionsForRecipient', () => {
  it('선택한 그룹에서 현재 사용자를 수신자로 지정한 질문만 센다', () => {
    expect(countQuestionsForRecipient(questions, 'group_1', 'me')).toBe(1);
  });

  it('그룹이나 사용자가 없으면 질문을 세지 않는다', () => {
    expect(countQuestionsForRecipient(questions, undefined, 'me')).toBe(0);
    expect(countQuestionsForRecipient(questions, 'group_1', undefined)).toBe(0);
  });
});
