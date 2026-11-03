import {useRef, useState} from 'react';
import {ApiError} from '../../../services/apiClient';
import {createFriendQuestionAnswer} from '../api/friendQuestionApi';

export function useFriendQuestionAnswer(groupId: string, questionId: string, onCreated: () => Promise<void>) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const submit = async (content: string) => {
    if (submittingRef.current || !content.trim()) {
      return false;
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    setError(null);
    try {
      await createFriendQuestionAnswer(groupId, questionId, content);
      await onCreated();
      return true;
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '답변을 등록하지 못했어요.');
      if (requestError instanceof ApiError && (requestError.status === 401 || requestError.status === 403 || requestError.status === 409)) {
        await onCreated();
      }
      return false;
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return {submit, isSubmitting, error};
}
