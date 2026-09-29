import { Alert } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createPersonalPost,
  deletePersonalPostPhoto,
  fetchRecommendedPersonalTags,
  updatePersonalPost,
  uploadPersonalPostPhoto,
} from '../../../services/personalFeed';
import {
  createFriendPost,
  deleteFriendPostPhoto,
  fetchRecommendedFriendTags,
  updateFriendPost,
  uploadFriendPostPhoto,
} from '../../friend-feed/api/friendFeedApi';
import {canManageFriendPost} from '../../friend-feed/model/postPermissions';
import { useApp } from '../../../state/AppContext';
import { EmotionType } from '../../../types';
import {PostPhoto} from '../model/photo';
import { normalizeTags, parseTags } from '../model/tags';

export function useRecordForm() {
  const {
    user,
    currentTheme,
    selectedGroup,
    editingPersonalPost,
    editingFriendPost,
    clearPersonalPostEdit,
    clearFriendPostEdit,
    setActiveTab,
  } = useApp();
  const [emotion, setEmotion] = useState<EmotionType | null>(null);
  const [content, setContent] = useState('');
  const [tagText, setTagText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<
    string | undefined
  >();
  const [selectedPhoto, setSelectedPhoto] = useState<PostPhoto | null>(
    null,
  );
  const [isPhotoRemovalRequested, setIsPhotoRemovalRequested] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitPendingRef = useRef(false);
  const [pendingFriendPhotoUpload, setPendingFriendPhotoUpload] = useState<{
    groupId: string;
    postId: string;
  } | null>(null);
  const [recommendedTags, setRecommendedTags] = useState<string[]>([]);
  const [isLoadingRecommendedTags, setIsLoadingRecommendedTags] =
    useState(false);
  const isPersonal = currentTheme === 'personal';
  const isEditing = isPersonal
    ? editingPersonalPost != null
    : editingFriendPost != null;
  const tags = useMemo(() => normalizeTags(selectedTags), [selectedTags]);

  const loadRecommendedTags = useCallback(async () => {
    setIsLoadingRecommendedTags(true);

    try {
      if (isPersonal) {
        setRecommendedTags(await fetchRecommendedPersonalTags());
        return;
      }
      setRecommendedTags(
        selectedGroup
          ? await fetchRecommendedFriendTags(selectedGroup.id)
          : [],
      );
    } catch {
      setRecommendedTags([]);
    } finally {
      setIsLoadingRecommendedTags(false);
    }
  }, [isPersonal, selectedGroup]);

  useEffect(() => {
    loadRecommendedTags();
  }, [loadRecommendedTags]);

  useEffect(() => {
    const editingPost = isPersonal ? editingPersonalPost : editingFriendPost;
    if (!editingPost) {
      return;
    }
    setEmotion(editingPost.emotion);
    setContent(editingPost.content ?? '');
    setSelectedTags(editingPost.tags);
    setTagText('');
    setExistingPhotoUrl(editingPost.photoUrl);
    setSelectedPhoto(null);
    setIsPhotoRemovalRequested(false);
    setPendingFriendPhotoUpload(null);
    setSubmitError(null);
  }, [editingPersonalPost, editingFriendPost, isPersonal]);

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
    setExistingPhotoUrl(undefined);
    setSelectedPhoto(null);
    setIsPhotoRemovalRequested(false);
  };

  const setPhoto = (photo: PostPhoto) => {
    setSelectedPhoto(photo);
    setIsPhotoRemovalRequested(false);
  };

  const removePhoto = () => {
    setSelectedPhoto(null);
    if (existingPhotoUrl) {
      setIsPhotoRemovalRequested(true);
    }
  };

  const syncPersonalPhoto = async (postId: string) => {
    if (selectedPhoto) {
      await uploadPersonalPostPhoto(postId, selectedPhoto);
      return;
    }
    if (isPhotoRemovalRequested) {
      await deletePersonalPostPhoto(postId);
    }
  };

  const syncFriendPhoto = async (groupId: string, postId: string) => {
    if (selectedPhoto) {
      await uploadFriendPostPhoto(groupId, postId, selectedPhoto);
      return;
    }
    if (isPhotoRemovalRequested) {
      await deleteFriendPostPhoto(groupId, postId);
    }
  };

  const submit = async () => {
    if (submitPendingRef.current) {
      return;
    }
    if (!emotion) {
      setSubmitError('감정을 하나 선택해 주세요.');
      return;
    }
    setSubmitError(null);
    submitPendingRef.current = true;
    setIsSubmitting(true);
    let savedPost = false;
    let savedFriendEdit = false;
    let friendPhotoUpload: {groupId: string; postId: string} | null = null;
    try {
      if (isEditing && editingPersonalPost) {
        await updatePersonalPost(editingPersonalPost.id, {
          emotion,
          content,
          tags,
        });
        savedPost = true;
        await syncPersonalPhoto(editingPersonalPost.id);
        clearPersonalPostEdit();
        setActiveTab('feed');
        return;
      }
      if (isPersonal) {
        const postId = await createPersonalPost({ emotion, content, tags });
        savedPost = true;
        await syncPersonalPhoto(String(postId));
        clearForm();
        setActiveTab('feed');
        return;
      }
      if (!selectedGroup) {
        throw new Error('공유할 그룹을 선택해 주세요.');
      }
      if (editingFriendPost) {
        if (
          !canManageFriendPost(editingFriendPost, selectedGroup.id, user?.id)
        ) {
          throw new Error('이 게시글을 수정할 권한이 없어요.');
        }
        await updateFriendPost(selectedGroup.id, editingFriendPost.id, {
          emotion,
          content,
          tags,
        });
        savedFriendEdit = true;
        await syncFriendPhoto(selectedGroup.id, editingFriendPost.id);
        clearFriendPostEdit();
        clearForm();
        setActiveTab('feed');
        return;
      }
      if (pendingFriendPhotoUpload) {
        await syncFriendPhoto(
          pendingFriendPhotoUpload.groupId,
          pendingFriendPhotoUpload.postId,
        );
        clearForm();
        setActiveTab('feed');
        return;
      }
      const postId = await createFriendPost(selectedGroup.id, {
        emotion,
        content,
        tags,
      });
      savedPost = true;
      friendPhotoUpload = {groupId: selectedGroup.id, postId: String(postId)};
      setPendingFriendPhotoUpload(friendPhotoUpload);
      await syncFriendPhoto(selectedGroup.id, String(postId));
      clearForm();
      setActiveTab('feed');
    } catch (error) {
      if (savedFriendEdit) {
        setSubmitError(
          '수정 내용은 저장되었지만 사진을 처리하지 못했어요. 다시 눌러 사진 처리를 재시도해 주세요.',
        );
        return;
      }
      if (friendPhotoUpload || pendingFriendPhotoUpload) {
        setSubmitError(
          '글은 저장되었지만 사진을 처리하지 못했어요. 다시 눌러 사진 업로드를 재시도해 주세요.',
        );
        return;
      }
      if (savedPost) {
        clearPersonalPostEdit();
        clearForm();
        setActiveTab('feed');
        Alert.alert(
          '사진 업로드 실패',
          '기록은 저장되었지만 사진을 처리하지 못했어요. 피드에서 수정해 다시 시도해 주세요.',
        );
        return;
      }
      setSubmitError(
        error instanceof Error ? error.message : '기록을 저장하지 못했어요.',
      );
    } finally {
      submitPendingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    content,
    currentTheme,
    emotion,
    isEditing,
    isLoadingRecommendedTags,
    isPersonal,
    isSubmitting,
    photoPreviewUri:
      selectedPhoto?.uri ??
      (isPhotoRemovalRequested ? undefined : existingPhotoUrl),
    recommendedTags,
    selectedGroup,
    selectedTags,
    setContent,
    setEmotion,
    setPhoto,
    setTagText,
    submit,
    submitError,
    tagText,
    tags,
    addTypedTags,
    removePhoto,
    removeTag,
    toggleTag,
  };
}
