import React, {useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {ArrowRight, Camera, Hash} from 'lucide-react-native';
import {EMOTIONS} from '../data/mockData';
import {useApp} from '../state/AppContext';
import {colors, radius} from '../theme';
import {EmotionType} from '../types';

export function WriteView() {
  const {currentTheme, selectedGroup, addPost} = useApp();
  const [emotion, setEmotion] = useState<EmotionType | null>(null);
  const [content, setContent] = useState('');
  const [tagText, setTagText] = useState('');
  const isPersonal = currentTheme === 'personal';
  const accent = isPersonal
    ? colors.personal.accent
    : colors.friends.accent;
  const tags = tagText
    .split(/[\s,]+/)
    .map(tag => tag.replace(/^#/, '').trim())
    .filter(Boolean)
    .slice(0, 8);

  const submit = () => {
    if (!emotion) {
      return;
    }
    addPost({emotion, content, tags});
    setEmotion(null);
    setContent('');
    setTagText('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>오늘의 마음을 모아볼까요?</Text>
        <Text style={styles.subtitle}>
          {isPersonal
            ? '이 기록은 나만 볼 수 있어요.'
            : `${selectedGroup?.name ?? '친구 그룹'}에 공유됩니다.`}
        </Text>

        <Text style={styles.label}>감정 선택 · 필수</Text>
        <View style={styles.emotions}>
          {EMOTIONS.map(item => {
            const selected = emotion === item.type;
            return (
              <Pressable
                key={item.type}
                onPress={() => setEmotion(item.type)}
                accessibilityRole="button"
                accessibilityState={{selected}}
                style={[
                  styles.emotion,
                  selected && {
                    borderColor: item.color,
                    backgroundColor: `${item.color}15`,
                  },
                ]}>
                <Text style={styles.emotionEmoji}>{item.emoji}</Text>
                <Text
                  style={[
                    styles.emotionLabel,
                    selected && styles.selectedEmotionLabel,
                    selected && {color: item.color},
                  ]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>기록</Text>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="오늘 하루, 어떤 마음이 머물렀나요?"
          placeholderTextColor="#B4ACA4"
          multiline
          maxLength={1000}
          style={styles.textArea}
          textAlignVertical="top"
        />
        <Text style={styles.counter}>{content.length} / 1000</Text>

        <Pressable style={styles.photo}>
          <Camera size={20} color={colors.muted} />
          <Text style={styles.photoText}>사진 한 장 추가</Text>
          <Text style={styles.comingSoon}>연동 예정</Text>
        </Pressable>

        <View style={styles.tagInput}>
          <Hash size={18} color={colors.muted} />
          <TextInput
            value={tagText}
            onChangeText={setTagText}
            placeholder="태그를 띄어쓰기 또는 쉼표로 구분"
            placeholderTextColor="#B4ACA4"
            style={styles.tagText}
          />
        </View>

        <Pressable
          disabled={!emotion}
          onPress={submit}
          style={({pressed}) => [
            styles.submit,
            {backgroundColor: emotion ? accent : '#DDD7D0'},
            pressed && emotion && styles.pressed,
          ]}>
          <Text style={styles.submitText}>소중한 기록 모으기</Text>
          <ArrowRight size={18} color={colors.white} />
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  content: {padding: 20, paddingBottom: 40},
  title: {fontSize: 21, fontWeight: '900', color: colors.ink},
  subtitle: {marginTop: 5, color: colors.muted, fontSize: 11},
  label: {
    marginTop: 24,
    marginBottom: 10,
    color: '#5E5750',
    fontSize: 12,
    fontWeight: '800',
  },
  emotions: {flexDirection: 'row', flexWrap: 'wrap', gap: 9},
  emotion: {
    width: '30.5%',
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
  },
  emotionEmoji: {fontSize: 25},
  emotionLabel: {marginTop: 5, fontSize: 11, color: colors.muted},
  selectedEmotionLabel: {fontWeight: '900'},
  textArea: {
    minHeight: 150,
    padding: 15,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
  },
  counter: {textAlign: 'right', color: colors.muted, fontSize: 10, marginTop: 5},
  photo: {
    marginTop: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  photoText: {fontSize: 12, fontWeight: '700', color: colors.ink},
  comingSoon: {marginLeft: 'auto', fontSize: 9, color: colors.muted},
  tagInput: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tagText: {flex: 1, height: 48, marginLeft: 7, color: colors.ink, fontSize: 12},
  submit: {
    height: 52,
    marginTop: 22,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: {fontSize: 13, fontWeight: '900', color: colors.white},
  pressed: {opacity: 0.8, transform: [{scale: 0.99}]},
});
