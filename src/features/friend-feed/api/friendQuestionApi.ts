import {apiRequest} from '../../../services/apiClient';
import {Question, QuestionAnswer} from '../../../types';

interface QuestionAnswerApiResponse {
  id: number;
  author: {id: number; nickname: string; profileImageUrl: string | null};
  content: string;
  createdAt: string;
}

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
  answers?: QuestionAnswerApiResponse[];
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
    answers: (question.answers ?? []).map(toAnswer),
  };
}

function toAnswer(answer: QuestionAnswerApiResponse): QuestionAnswer {
  return {
    id: String(answer.id),
    author: {
      id: String(answer.author.id),
      nickname: answer.author.nickname,
      profileImageUrl: answer.author.profileImageUrl ?? undefined,
    },
    content: answer.content,
    createdAt: answer.createdAt,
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

export async function createFriendQuestionAnswer(
  groupId: string,
  questionId: string,
  content: string,
): Promise<QuestionAnswer> {
  const response = await apiRequest<QuestionAnswerApiResponse>(
    `/groups/${encodeURIComponent(groupId)}/questions/${encodeURIComponent(questionId)}/answers`,
    {method: 'POST', body: {content: content.trim()}},
  );
  return toAnswer(response);
}
