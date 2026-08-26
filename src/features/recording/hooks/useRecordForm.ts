import {useEffect, useMemo, useState} from 'react';
import {createPersonalPost, updatePersonalPost} from '../../../services/personalFeed';
import {useApp} from '../../../state/AppContext';
import {EmotionType} from '../../../types';
import {normalizeTags, parseTags} from '../model/tags';

export function useRecordForm() {
  const {
    currentTheme,
    selectedGroup,
    addPost,
    editingPersonalPost,
    clearPersonalPostEdit,
    setActiveTab,
  } = useApp();
  const [emotion, setEmotion] = useState<EmotionType | null>(null);
  const [content, setContent] = useState('');
  const [tagText, setTagText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [photoUrl, setPhotoUrl] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isPersonal = currentTheme === 'personal';
  const isEditing = isPersonal && editingPersonalPost !== null;
  const tags = useMemo(() => normalizeTags(selectedTags), [selectedTags]);

  useEffect(() => {
    if (!editingPersonalPost || !isPersonal) {
      return;
    }
    setEmotion(editingPersonalPost.emotion);
    setContent(editingPersonalPost.content ?? '');
    setSelectedTags(editingPersonalPost.tags);
    setTagText('');
    setPhotoUrl(editingPersonalPost.photoUrl);
    setSubmitError(null);
  }, [editingPersonalPost, isPersonal]);

  const addTypedTags = () => {
    const nextTags = parseTags(tagText);
    if (nextTags.length === 0) {
      return;
    }
    setSelectedTags(current => normalizeTags([...current, ...nextTags]));
    setTagText('');
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(current =>
      current.includes(tag)
        ? current.filter(item => item !== tag)
        : normalizeTags([...current, tag]),
    );
  };

  const removeTag = (tag: string) => {
    setSelectedTags(current => current.filter(item => item !== tag));
  };

  const clearForm = () => {
    setEmotion(null);
    setContent('');
    setTagText('');
    setSelectedTags([]);
    setPhotoUrl(undefined);
  };

  const submit = async () => {
    if (!emotion) {
      setSubmitError('감정을 하나 선택해 주세요.');
      return;
    }
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      if (isEditing && editingPersonalPost) {
        await updatePersonalPost(editingPersonalPost.id, {
          emotion,
          content,
          tags,
          photoUrl,
        });
        clearPersonalPostEdit();
        setActiveTab('feed');
        return;
      }
      if (isPersonal) {
        await createPersonalPost({emotion, content, tags, photoUrl});
        clearForm();
        setActiveTab('feed');
        return;
      }
      addPost({emotion, content, tags});
      clearForm();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : '기록을 저장하지 못했어요.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    content,
    currentTheme,
    emotion,
    isEditing,
    isPersonal,
    isSubmitting,
    photoUrl,
    selectedGroup,
    selectedTags,
    setContent,
    setEmotion,
    setPhotoUrl,
    setTagText,
    submit,
    submitError,
    tagText,
    tags,
    addTypedTags,
    removeTag,
    toggleTag,
  };
}
