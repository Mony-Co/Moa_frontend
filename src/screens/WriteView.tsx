import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Camera, Check, ImagePlus, Tag, X } from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { EmotionImage } from '../components/EmotionImage';
import { EMOTIONS } from '../data/mockData';
import { useRecordForm } from '../features/recording/hooks/useRecordForm';
import { colors } from '../theme';

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function WriteView() {
  const {
    content,
    emotion,
    isEditing,
    isLoadingRecommendedTags,
    isPersonal,
    isSubmitting,
    photoPreviewUri,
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
  } = useRecordForm();
  const [photoError, setPhotoError] = useState<string | null>(null);
  const accent = isPersonal ? colors.personal.accent : colors.friends.accent;
  const accentBackground = { backgroundColor: accent };

  const selectPhoto = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        includeBase64: false,
      });
      if (result.didCancel) {
        return;
      }
      if (result.errorCode) {
        setPhotoError('사진을 선택하지 못했어요. 다시 시도해 주세요.');
        return;
      }

      const photo = result.assets?.[0];
      if (!photo?.uri || !photo.type || !ALLOWED_IMAGE_TYPES.has(photo.type)) {
        setPhotoError('JPEG, PNG, WebP 형식의 사진만 선택할 수 있어요.');
        return;
      }
      if (
        photo.fileSize !== undefined &&
        photo.fileSize > MAX_IMAGE_SIZE_BYTES
      ) {
        setPhotoError('10MB 이하의 사진만 선택할 수 있어요.');
        return;
      }

      setPhoto({
        uri: photo.uri,
        name: photo.fileName ?? `photo.${photo.type.split('/')[1]}`,
        type: photo.type as 'image/jpeg' | 'image/png' | 'image/webp',
      });
      setPhotoError(null);
    } catch {
      setPhotoError('사진을 선택하지 못했어요. 다시 시도해 주세요.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.content, styles.personalContent]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <Text style={[styles.title, styles.personalTitle]}>
            {isEditing
              ? isPersonal
                ? '✍ 기록 수정하기'
                : '✍ 공유 글 수정하기'
              : '✍ 오늘 하루 모아보기'}
          </Text>
          <View style={[styles.themeBadge, { backgroundColor: `${accent}12` }]}>
            <Text
              style={[
                styles.themeBadgeText,
                styles.personalThemeBadgeText,
                { color: accent },
              ]}
            >
              {isPersonal ? '나만의 기록' : `${selectedGroup?.name} 공유`}
            </Text>
          </View>
        </View>

        <Text style={[styles.label, styles.personalLabel]}>
          오늘의 감정 조각 (필수)
        </Text>
        <View style={[styles.emotions, styles.personalEmotions]}>
          {EMOTIONS.map(item => {
            const selected = emotion === item.type;
            return (
              <Pressable
                key={item.type}
                onPress={() => setEmotion(item.type)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[
                  styles.emotion,
                  styles.personalEmotion,
                  selected && {
                    borderColor: accent,
                    backgroundColor: `${accent}12`,
                  },
                ]}
              >
                <EmotionImage emotion={item.type} size={34} />
                <Text
                  style={[
                    styles.emotionLabel,
                    styles.personalEmotionLabel,
                    selected && styles.selectedEmotionLabel,
                    selected && { color: accent },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, styles.personalLabel]}>
          하루 조각 (선택)
        </Text>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="마무리되는 하루와 만난 나만의 순간이에요. 오늘의 감정이나 일을 솔직하게 적어보세요..."
          placeholderTextColor="#B2B5B0"
          multiline
          maxLength={300}
          style={[styles.textArea, styles.personalTextArea]}
          textAlignVertical="top"
        />
        <Text style={[styles.counter, styles.personalCounter]}>
          {content.length}/300
        </Text>

        <>
            <View style={styles.photoHeader}>
              <Text style={[styles.label, styles.personalLabel]}>
                사진 추가 (선택, 최대 1장)
              </Text>
              <View style={styles.photoActions}>
                <Text style={[styles.photoPolicy, styles.personalPhotoPolicy]}>
                  JPEG · PNG · WebP, 최대 10MB
                </Text>
                {photoPreviewUri ? (
                  <Pressable
                    accessibilityLabel="첨부 사진 삭제하기"
                    onPress={() => {
                      removePhoto();
                      setPhotoError(null);
                    }}
                  >
                    <Text style={[styles.photoRemove, { color: accent }]}>
                      삭제
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
            <Pressable
              accessibilityLabel={
                photoPreviewUri ? '사진 다시 선택하기' : '사진 첨부하기'
              }
              onPress={selectPhoto}
              style={[styles.photo, styles.personalPhoto]}
            >
              {photoPreviewUri ? (
                <>
                  <Image
                    accessibilityLabel="첨부한 사진 미리보기"
                    source={{ uri: photoPreviewUri }}
                    resizeMode="contain"
                    style={styles.photoPreview}
                  />
                  <View style={styles.photoChangeHint}>
                    <Text style={styles.photoChangeHintText}>
                      탭하여 사진 다시 선택
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={[styles.photoIcon, styles.personalPhotoIcon]}>
                    <ImagePlus size={19} color={colors.muted} />
                  </View>
                  <Text style={[styles.photoText, styles.personalPhotoText]}>
                    사진 첨부하기
                  </Text>
                  <Text style={[styles.photoHint, styles.personalPhotoHint]}>
                    탭하여 사진을 선택해 주세요
                  </Text>
                </>
              )}
            </Pressable>
            {photoError ? (
              <Text style={styles.photoError}>{photoError}</Text>
            ) : null}
        </>

        <Text style={[styles.label, styles.personalLabel]}>
          태그 입력 (선택)
        </Text>
        <View style={[styles.tagInput, styles.personalTagInput]}>
          <Tag size={13} color={colors.muted} />
          <TextInput
            value={tagText}
            onChangeText={setTagText}
            placeholder="태그 입력 후 Enter 또는 스페이스바"
            placeholderTextColor="#B7BBB6"
            style={[styles.tagText, styles.personalTagText]}
          />
          <Pressable onPress={addTypedTags} accessibilityLabel="태그 추가">
            <Text style={[styles.addTag, styles.personalAddTag]}>추가</Text>
          </Pressable>
        </View>
        {tags.length > 0 ? (
          <View style={styles.selectedTags}>
            {tags.map(tag => (
              <Pressable
                key={tag}
                onPress={() => removeTag(tag)}
                accessibilityLabel={`${tag} 태그 삭제`}
                style={[styles.selectedTag, { borderColor: `${accent}55` }]}
              >
                <Text style={[styles.selectedTagText, { color: accent }]}>
                  #{tag}
                </Text>
                <X size={10} color={accent} />
              </Pressable>
            ))}
          </View>
        ) : null}
        <>
            <Text style={[styles.suggestionTitle, styles.personalSuggestionTitle]}>
              추천 태그
            </Text>
            {isLoadingRecommendedTags ? (
              <Text style={styles.recommendedTagMessage}>
                추천 태그를 불러오는 중이에요.
              </Text>
            ) : recommendedTags.length === 0 ? (
              <Text style={styles.recommendedTagMessage}>
                추천 태그가 없어요.
              </Text>
            ) : (
              <View
                style={[styles.recommendedTags, styles.personalRecommendedTags]}
              >
                {recommendedTags.map(tag => {
                  const selected = selectedTags.includes(tag);
                  return (
                    <Pressable
                      key={tag}
                      onPress={() => toggleTag(tag)}
                      style={[
                        styles.recommendedTag,
                        styles.personalRecommendedTag,
                        selected && {
                          borderColor: accent,
                          backgroundColor: `${accent}10`,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.recommendedTagText,
                          styles.personalRecommendedTagText,
                          selected && { color: accent },
                        ]}
                      >
                        #{tag}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
        </>

        <Pressable
          disabled={!emotion || isSubmitting}
          onPress={submit}
          style={[
            styles.submit,
            styles.personalSubmit,
            emotion && !isSubmitting ? accentBackground : styles.submitDisabled,
          ]}
        >
          <Check size={14} color={colors.white} />
          <Text style={[styles.submitText, styles.personalSubmitText]}>
            {isSubmitting
              ? '저장 중...'
              : isEditing
              ? isPersonal
                ? '기록 수정하기'
                : '공유 글 수정하기'
              : isPersonal
              ? '기록 모으기'
              : '친구들과 공유하기'}
          </Text>
        </Pressable>
        {submitError ? (
          <Text style={styles.submitError}>{submitError}</Text>
        ) : null}

        <View style={[styles.privacy, styles.personalPrivacy]}>
          <Camera size={11} color={colors.muted} />
          <Text style={[styles.privacyText, styles.personalPrivacyText]}>
            {isPersonal
              ? '이 기록은 작성자만 볼 수 있어요.'
              : '선택한 그룹의 현재 멤버에게만 공개돼요.'}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 30 },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '900', color: colors.ink },
  themeBadge: {
    marginLeft: 7,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
  },
  themeBadgeText: { fontSize: 9, fontWeight: '800' },
  label: {
    marginTop: 15,
    marginBottom: 8,
    color: '#747873',
    fontSize: 10,
    fontWeight: '800',
  },
  emotions: { flexDirection: 'row', gap: 6 },
  emotion: {
    flex: 1,
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E7E2',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emotionLabel: { marginTop: 3, fontSize: 8, color: colors.muted },
  selectedEmotionLabel: { fontWeight: '900' },
  textArea: {
    minHeight: 126,
    padding: 14,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#E2E6E1',
    backgroundColor: colors.white,
    fontSize: 11,
    lineHeight: 15,
    color: colors.ink,
  },
  counter: {
    alignSelf: 'flex-end',
    marginTop: -16,
    marginRight: 8,
    marginBottom: 5,
    fontSize: 8,
    color: colors.muted,
  },
  photoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  photoActions: {
    marginTop: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  photoPolicy: { fontSize: 8, color: colors.muted },
  photoRemove: { fontSize: 8, fontWeight: '800' },
  photo: {
    height: 86,
    borderRadius: 11,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#D6DCD7',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.45)',
    overflow: 'hidden',
  },
  photoIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F4F1',
  },
  photoText: {
    marginTop: 5,
    fontSize: 10,
    fontWeight: '800',
    color: '#767A76',
  },
  photoHint: { marginTop: 3, fontSize: 8, color: '#ACB0AC' },
  photoPreview: { width: '100%', height: '100%' },
  photoChangeHint: {
    position: 'absolute',
    bottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(31, 34, 31, 0.68)',
  },
  photoChangeHintText: { fontSize: 8, fontWeight: '800', color: colors.white },
  photoError: { marginTop: 5, fontSize: 7, color: '#DC5A68' },
  tagInput: {
    height: 40,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#E2E6E1',
  },
  tagText: { flex: 1, marginLeft: 6, fontSize: 10, color: colors.ink },
  addTag: { fontSize: 10, fontWeight: '800', color: colors.ink },
  selectedTags: {
    marginTop: 7,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  selectedTag: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: colors.white,
  },
  selectedTagText: { fontSize: 9, fontWeight: '800' },
  suggestionTitle: { marginTop: 8, fontSize: 9, color: colors.muted },
  recommendedTags: {
    marginTop: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  recommendedTag: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EAEBE8',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  recommendedTagText: { fontSize: 8, color: '#858985' },
  recommendedTagMessage: {
    marginTop: 7,
    fontSize: 9,
    color: colors.muted,
  },
  submit: {
    height: 46,
    marginTop: 20,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  submitDisabled: { backgroundColor: '#E3E4E0' },
  submitText: { fontSize: 11, fontWeight: '900', color: colors.white },
  submitError: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 10,
    color: '#DC5A68',
  },
  privacy: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  privacyText: { fontSize: 8, color: colors.muted },
  personalContent: { paddingHorizontal: 16, paddingTop: 19, paddingBottom: 32 },
  personalTitle: { fontSize: 17 },
  personalThemeBadgeText: { fontSize: 10 },
  personalLabel: { marginTop: 18, marginBottom: 9, fontSize: 12 },
  personalEmotions: { gap: 6 },
  personalEmotion: { height: 66, borderRadius: 12 },
  personalEmotionLabel: { marginTop: 4, fontSize: 10 },
  personalTextArea: {
    minHeight: 132,
    padding: 14,
    fontSize: 13,
    lineHeight: 18,
  },
  personalCounter: { marginTop: -19, fontSize: 9 },
  personalPhotoPolicy: { fontSize: 9 },
  personalPhoto: { height: 180, borderRadius: 11 },
  personalPhotoIcon: { width: 33, height: 33, borderRadius: 17 },
  personalPhotoText: { fontSize: 11 },
  personalPhotoHint: { fontSize: 9 },
  personalTagInput: { height: 42, borderRadius: 10, paddingHorizontal: 11 },
  personalTagText: { fontSize: 12 },
  personalAddTag: { fontSize: 12 },
  personalSelectedTags: { marginTop: 8, gap: 6 },
  personalSuggestionTitle: { marginTop: 10, fontSize: 10 },
  personalRecommendedTags: { marginTop: 7, gap: 6 },
  personalRecommendedTag: { paddingHorizontal: 9, paddingVertical: 5 },
  personalRecommendedTagText: { fontSize: 10 },
  personalSubmit: { height: 48, marginTop: 22, borderRadius: 11 },
  personalSubmitText: { fontSize: 13 },
  personalPrivacy: { marginTop: 10, gap: 5 },
  personalPrivacyText: { fontSize: 9 },
});
