import {useCallback, useEffect, useRef, useState} from 'react';
import {Question} from '../../../types';
import {ApiError} from '../../../services/apiClient';
import {createFriendQuestion, fetchFriendQuestions} from '../api/friendQuestionApi';

type QuestionStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useFriendQuestions(groupId: string | undefined, userId: string | undefined) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [status, setStatus] = useState<QuestionStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const creatingRef = useRef(false);
  const activeGroupIdRef = useRef(groupId);
  activeGroupIdRef.current = groupId;

  const refresh = useCallback(async () => {
    if (!groupId || !userId) {
      setQuestions([]);
      setStatus('idle');
      setError(null);
      return;
    }
    setStatus('loading');
    setError(null);
    try {
      const nextQuestions = await fetchFriendQuestions(groupId);
      if (activeGroupIdRef.current === groupId) {
        setQuestions(nextQuestions);
        setStatus('ready');
      }
    } catch (requestError) {
      if (activeGroupIdRef.current === groupId) {
        setQuestions([]);
        setStatus('error');
        setError(requestError instanceof Error ? requestError.message : '질문을 불러오지 못했어요.');
      }
    }
  }, [groupId, userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(async (content: string, recipientIds: string[]) => {
    if (!groupId || !userId) {
      throw new Error('질문할 그룹을 선택해 주세요.');
    }
    if (creatingRef.current) {
      return;
    }
    creatingRef.current = true;
    setIsCreating(true);
    try {
      const question = await createFriendQuestion(groupId, content, recipientIds);
      if (activeGroupIdRef.current === groupId) {
        setQuestions(current => [question, ...current]);
        setStatus('ready');
        setError(null);
      }
    } catch (requestError) {
      if (activeGroupIdRef.current === groupId && requestError instanceof ApiError && (requestError.status === 401 || requestError.status === 403)) {
        setQuestions([]);
        setStatus('error');
        setError(requestError.message);
      }
      throw requestError;
    } finally {
      creatingRef.current = false;
      setIsCreating(false);
    }
  }, [groupId, userId]);

  return {questions, status, error, isCreating, refresh, create};
}
