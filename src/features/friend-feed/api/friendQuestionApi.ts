import {apiRequest} from '../../../services/apiClient';
import {Question} from '../../../types';

interface QuestionApiResponse {
  id: number;
  groupId: number;
  asker: {
    id: number;
    nickname: string;
    profileImageUrl: string | null;
  };
  content: string;
  createdAt: string;
  recipients: Array<{id: number; nickname: string}>;
  answerCount: number;
}

interface QuestionListApiResponse {
  questions: QuestionApiResponse[];
}

function toQuestion(question: QuestionApiResponse): Question {
  return {
    id: String(question.id),
    groupId: String(question.groupId),
    asker: {
      id: String(question.asker.id),
      nickname: question.asker.nickname,
      profileImageUrl: question.asker.profileImageUrl ?? undefined,
    },
    content: question.content,
    createdAt: question.createdAt,
    recipientIds: question.recipients.map(recipient => String(recipient.id)),
    recipientNames: question.recipients.map(recipient => recipient.nickname),
    answerCount: question.answerCount,
  };
}

export async function fetchFriendQuestions(groupId: string): Promise<Question[]> {
  const response = await apiRequest<QuestionListApiResponse>(
    `/groups/${encodeURIComponent(groupId)}/questions`,
  );
  return response.questions.map(toQuestion);
}

export async function createFriendQuestion(
  groupId: string,
  content: string,
  recipientIds: string[],
): Promise<Question> {
  const response = await apiRequest<QuestionApiResponse>(
    `/groups/${encodeURIComponent(groupId)}/questions`,
    {
      method: 'POST',
      body: {content: content.trim(), recipientIds: recipientIds.map(Number)},
    },
  );
  return toQuestion(response);
}
