import {Question} from '../../../types';

export function countQuestionsForRecipient(
  questions: Question[],
  groupId: string | undefined,
  recipientId: string | undefined,
): number {
  if (!groupId || !recipientId) {
    return 0;
  }

  return questions.filter(
    question =>
      question.groupId === groupId &&
      question.recipientIds.includes(recipientId),
  ).length;
}
