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
import {colors} from '../theme';
import {ThemeMode} from '../types';

const choices = [
  {
    theme: 'personal' as ThemeMode,
    title: '개인 테마',
    description: '오직 나만을 위해 남기는 아늑하고 온전한 비공개 감정 수첩',
    detail: '완전한 개인 비밀 보장',
    icon: UserRound,
    detailIcon: EyeOff,
  },
  {
    theme: 'friends' as ThemeMode,
    title: '친구 테마',
    description: '소중한 친구들과 일상 조각을 모으고 따뜻한 공감을 나누는 공간',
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
          <Sparkles size={17} color={colors.personal.accent} />
        </View>
        <Text style={styles.title}>시작할 테마를 선택하세요</Text>
        <Text style={styles.subtitle}>
          언제든지 자유롭게 테마를 전환할 수 있어요.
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
                  pressed && {borderColor: accent, opacity: 0.82},
                ]}>
                <View style={[styles.cardIcon, {backgroundColor: `${accent}12`}]}>
                  <Icon size={20} color={accent} />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTitleRow}>
                    <Text style={styles.cardTitle}>{choice.title}</Text>
                    <ChevronRight size={16} color="#BCB9B3" />
                  </View>
                  <Text style={styles.cardDescription}>
                    {choice.description}
                  </Text>
                  <View style={styles.detailRow}>
                    <DetailIcon size={11} color={accent} />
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
  content: {flex: 1, justifyContent: 'center', paddingHorizontal: 36},
  titleIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: colors.personal.soft,
  },
  title: {
    marginTop: 14,
    textAlign: 'center',
    color: colors.ink,
    fontSize: 19,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 9,
    textAlign: 'center',
    color: colors.muted,
    fontSize: 11,
    lineHeight: 15,
  },
  cards: {marginTop: 32, gap: 14},
  card: {
    minHeight: 136,
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 20,
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ECE9E3',
    shadowColor: '#594B3E',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  cardIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {flex: 1, marginLeft: 16},
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {fontSize: 15, color: colors.ink, fontWeight: '900'},
  cardDescription: {
    marginTop: 7,
    color: '#77736D',
    fontSize: 11,
    lineHeight: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  detail: {fontSize: 10, fontWeight: '800'},
});
