import React, {useMemo} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {CalendarDays, TrendingUp} from 'lucide-react-native';
import {EMOTIONS} from '../data/mockData';
import {useApp} from '../state/AppContext';
import {colors, radius} from '../theme';

const week = ['월', '화', '수', '목', '금', '토', '일'];
const getDayBackground = (active: boolean, color: string) => ({
  backgroundColor: active ? `${color}18` : '#F5F2EE',
});

export function StatsView() {
  const {posts} = useApp();
  const personalPosts = posts.filter(post => post.type === 'personal');
  const counts = useMemo(
    () =>
      EMOTIONS.map(emotion => ({
        ...emotion,
        count: personalPosts.filter(post => post.emotion === emotion.type)
          .length,
      })),
    [personalPosts],
  );
  const max = Math.max(1, ...counts.map(item => item.count));

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>나의 감정 흐름</Text>
      <Text style={styles.subtitle}>차곡차곡 모인 마음을 돌아보세요.</Text>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <CalendarDays size={19} color={colors.personal.accent} />
          <Text style={styles.cardTitle}>이번 주 감정</Text>
        </View>
        <View style={styles.week}>
          {week.map((day, index) => {
            const emotion = counts[index % counts.length];
            return (
              <View key={day} style={styles.day}>
                <Text style={styles.dayLabel}>{day}</Text>
                <View
                  style={[
                    styles.dayEmotion,
                    getDayBackground(
                      index < personalPosts.length,
                      emotion.color,
                    ),
                  ]}>
                  <Text style={styles.dayEmoji}>
                    {index < personalPosts.length ? emotion.emoji : '·'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <TrendingUp size={19} color={colors.personal.accent} />
          <Text style={styles.cardTitle}>감정 분포</Text>
        </View>
        {counts.map(item => (
          <View key={item.type} style={styles.barRow}>
            <Text style={styles.barEmoji}>{item.emoji}</Text>
            <Text style={styles.barLabel}>{item.label}</Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${(item.count / max) * 100}%`,
                    backgroundColor: item.color,
                  },
                ]}
              />
            </View>
            <Text style={styles.barCount}>{item.count}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 20, paddingBottom: 40},
  title: {fontSize: 21, fontWeight: '900', color: colors.ink},
  subtitle: {marginTop: 5, color: colors.muted, fontSize: 11},
  card: {
    marginTop: 18,
    padding: 17,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cardHeader: {flexDirection: 'row', alignItems: 'center', gap: 8},
  cardTitle: {fontSize: 14, fontWeight: '900', color: colors.ink},
  week: {flexDirection: 'row', justifyContent: 'space-between', marginTop: 18},
  day: {alignItems: 'center', gap: 8},
  dayLabel: {fontSize: 10, fontWeight: '700', color: colors.muted},
  dayEmotion: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayEmoji: {fontSize: 18, color: colors.muted},
  barRow: {flexDirection: 'row', alignItems: 'center', marginTop: 15},
  barEmoji: {width: 24, fontSize: 17},
  barLabel: {width: 38, fontSize: 10, color: colors.muted},
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#F1EDE8',
    overflow: 'hidden',
  },
  barFill: {height: '100%', borderRadius: 999},
  barCount: {
    width: 24,
    textAlign: 'right',
    fontSize: 11,
    fontWeight: '800',
    color: colors.ink,
  },
});
