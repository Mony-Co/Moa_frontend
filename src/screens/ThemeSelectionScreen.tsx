import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  ChevronRight,
  EyeOff,
  HeartHandshake,
  Sparkles,
  UserRound,
  UsersRound,
} from 'lucide-react-native';
import {useApp} from '../state/AppContext';
import {colors, radius} from '../theme';
import {ThemeMode} from '../types';

const choices = [
  {
    theme: 'personal' as ThemeMode,
    title: '개인 테마',
    description: '오직 나만을 위해 남기는 아늑한 비공개 감정 수첩',
    detail: '완전한 개인 비밀 보장',
    icon: UserRound,
    detailIcon: EyeOff,
  },
  {
    theme: 'friends' as ThemeMode,
    title: '친구 테마',
    description: '소중한 친구들과 일상 조각을 모으는 따뜻한 공간',
    detail: '최대 5명의 프라이빗 그룹',
    icon: UsersRound,
    detailIcon: HeartHandshake,
  },
];

export function ThemeSelectionScreen() {
  const {selectInitialTheme} = useApp();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.titleIcon}>
          <Sparkles size={22} color={colors.personal.accent} />
        </View>
        <Text style={styles.title}>시작할 테마를 선택하세요</Text>
        <Text style={styles.subtitle}>
          나중에 언제든지 상단 토글로 자유롭게 바꿀 수 있어요.
        </Text>
        <View style={styles.cards}>
          {choices.map(choice => {
            const Icon = choice.icon;
            const DetailIcon = choice.detailIcon;
            const accent =
              choice.theme === 'personal'
                ? colors.personal.accent
                : colors.friends.accent;
            return (
              <Pressable
                key={choice.theme}
                accessibilityRole="button"
                onPress={() => selectInitialTheme(choice.theme)}
                style={({pressed}) => [
                  styles.card,
                  pressed && {borderColor: accent, opacity: 0.8},
                ]}>
                <View style={[styles.cardIcon, {backgroundColor: `${accent}15`}]}>
                  <Icon size={27} color={accent} />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTitleRow}>
                    <Text style={styles.cardTitle}>{choice.title}</Text>
                    <ChevronRight size={20} color={accent} />
                  </View>
                  <Text style={styles.cardDescription}>
                    {choice.description}
                  </Text>
                  <View style={styles.detailRow}>
                    <DetailIcon size={14} color={accent} />
                    <Text style={[styles.detail, {color: accent}]}>
                      {choice.detail}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: colors.personal.background},
  content: {flex: 1, justifyContent: 'center', paddingHorizontal: 22},
  titleIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: colors.personal.soft,
  },
  title: {
    marginTop: 18,
    textAlign: 'center',
    color: colors.ink,
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    marginTop: 9,
    textAlign: 'center',
    color: colors.muted,
    fontSize: 12,
  },
  cards: {marginTop: 34, gap: 16},
  card: {
    flexDirection: 'row',
    padding: 18,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cardIcon: {
    width: 54,
    height: 54,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {flex: 1, marginLeft: 14},
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {fontSize: 17, color: colors.ink, fontWeight: '900'},
  cardDescription: {
    marginTop: 6,
    color: '#6D665F',
    fontSize: 12,
    lineHeight: 19,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
  },
  detail: {fontSize: 10, fontWeight: '800'},
});
