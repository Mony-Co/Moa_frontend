import React, {useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react-native';
import {EmotionImage} from '../components/EmotionImage';
import {useApp} from '../state/AppContext';
import {colors} from '../theme';
import {EmotionType} from '../types';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const RECENT_EMOTIONS: EmotionType[] = [
  'joy',
  'sadness',
  'calm',
  'tired',
  'calm',
  'joy',
  'calm',
];

function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(date.getDate()).padStart(2, '0')}`;
}

function getRecentDates(today: Date) {
  return Array.from({length: 7}, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });
}

function buildCalendarDays(year: number, month: number) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();
  const days = Array.from({length: firstWeekday + lastDate}, (_, index) =>
    index < firstWeekday ? '' : String(index - firstWeekday + 1),
  );
  while (days.length % 7 !== 0) {
    days.push('');
  }
  return days;
}

function formatShortDate(date: Date) {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function StatsView() {
  const {representativeEmotions} = useApp();
  const [today] = useState(() => new Date());
  const [calendarDate, setCalendarDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const recentDates = useMemo(() => getRecentDates(today), [today]);
  const recentStart = recentDates[0];
  const recentEnd = recentDates[recentDates.length - 1];
  const calendarYear = calendarDate.getFullYear();
  const calendarMonth = calendarDate.getMonth() + 1;
  const calendarDays = useMemo(
    () => buildCalendarDays(calendarYear, calendarMonth),
    [calendarMonth, calendarYear],
  );
  const emotionByDate = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(representativeEmotions).map(([date, representative]) => [
          date,
          representative.emotion,
        ]),
      ),
    [representativeEmotions],
  );

  const moveMonth = (offset: number) => {
    setCalendarDate(
      current =>
        new Date(current.getFullYear(), current.getMonth() + offset, 1),
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <CalendarDays size={14} color={colors.personal.accent} />
            <Text style={styles.cardTitle}>월별 감정 캘린더</Text>
          </View>
          <View style={styles.monthNavigation}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="이전 달 보기"
              onPress={() => moveMonth(-1)}
              style={styles.monthButton}>
              <ChevronLeft size={13} color={colors.muted} />
            </Pressable>
            <Text testID="stats-calendar-month" style={styles.month}>
              {calendarYear}년 {calendarMonth}월
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="다음 달 보기"
              onPress={() => moveMonth(1)}
              style={styles.monthButton}>
              <ChevronRight size={13} color={colors.muted} />
            </Pressable>
          </View>
        </View>
        <View style={styles.weekRow}>
          {WEEKDAYS.map(day => (
            <Text key={day} style={styles.weekLabel}>
              {day}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {calendarDays.map((day, index) => {
            const dateKey = day
              ? toDateKey(
                  new Date(calendarYear, calendarMonth - 1, Number(day)),
                )
              : '';
            const selected = dateKey === toDateKey(recentEnd);
            return (
              <View key={`${day}-${index}`} style={styles.cell}>
                <View style={selected && styles.selectedCell}>
                  <Text
                    style={[
                      styles.dayNumber,
                      index % 7 === 0 && styles.sunday,
                      index % 7 === 6 && styles.saturday,
                    ]}>
                    {day}
                  </Text>
                  {emotionByDate[dateKey] ? (
                    <EmotionImage emotion={emotionByDate[dateKey]} size={18} />
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.chartCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <TrendingUp size={14} color={colors.personal.accent} />
            <Text style={styles.cardTitle}>최근 7일 감정 흐름</Text>
          </View>
          <View style={styles.periodBadge}>
            <Text style={styles.periodBadgeText}>
              {formatShortDate(recentStart)} - {formatShortDate(recentEnd)}
            </Text>
          </View>
        </View>
        <Text style={styles.chartSubtitle}>날짜별 대표 감정의 흐름</Text>
        <View style={styles.chart}>
          <View style={styles.chartCanvas}>
            {[styles.gridOne, styles.gridTwo, styles.gridThree].map(
              (gridStyle, index) => (
                <View
                  key={`grid-${index}`}
                  style={[styles.gridLine, gridStyle]}
                />
              ),
            )}
            <View style={[styles.lineSegment, styles.lineOne]} />
            <View style={[styles.lineSegment, styles.lineTwo]} />
            <View style={[styles.lineSegment, styles.lineThree]} />
            <View style={[styles.lineSegment, styles.lineFour]} />
            <View style={[styles.lineSegment, styles.lineFive]} />
            <View style={[styles.lineSegment, styles.lineSix]} />
            {[
              styles.pointOne,
              styles.pointTwo,
              styles.pointThree,
              styles.pointFour,
              styles.pointFive,
              styles.pointSix,
              styles.pointSeven,
            ].map((pointStyle, index) => (
              <View
                key={`point-${index}`}
                style={[styles.chartPoint, pointStyle]}
              />
            ))}
          </View>
          <View style={styles.chartEmotions}>
            {RECENT_EMOTIONS.map((emotion, index) => (
              <EmotionImage
                key={`${emotion}-${index}`}
                emotion={emotion}
                size={25}
              />
            ))}
          </View>
          <View style={styles.chartLabels}>
            {recentDates.map(date => (
              <Text key={toDateKey(date)} style={styles.chartLabel}>
                {WEEKDAYS[date.getDay()]}
              </Text>
            ))}
          </View>
        </View>
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>
            최근 7일에는 평온한 날이 가장 많았어요
          </Text>
          <Text style={styles.summaryText}>
            마지막 기록이 같은 수라면 가장 최근에 남긴 감정을 대표로 표시해요.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 13, paddingBottom: 25},
  card: {
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#EEEAE3',
    backgroundColor: colors.white,
  },
  chartCard: {
    marginTop: 12,
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#EEEAE3',
    backgroundColor: colors.white,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  cardTitle: {fontSize: 10, fontWeight: '900', color: colors.ink},
  monthNavigation: {flexDirection: 'row', alignItems: 'center', gap: 2},
  monthButton: {
    width: 27,
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  month: {fontSize: 8, fontWeight: '800', color: '#666762'},
  weekRow: {marginTop: 15, flexDirection: 'row'},
  weekLabel: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: 6,
    fontWeight: '700',
    color: colors.muted,
  },
  grid: {marginTop: 4, flexDirection: 'row', flexWrap: 'wrap'},
  cell: {
    width: '14.285%',
    height: 43,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCell: {
    width: 32,
    height: 39,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.personal.accent,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.personal.soft,
  },
  dayNumber: {fontSize: 6, color: '#72736F'},
  sunday: {color: '#EE7A8D'},
  saturday: {color: '#67A9BE'},
  periodBadge: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 7,
    backgroundColor: colors.personal.soft,
  },
  periodBadgeText: {
    fontSize: 6,
    fontWeight: '800',
    color: colors.personal.accent,
  },
  chartSubtitle: {marginTop: 5, fontSize: 6, color: colors.muted},
  chart: {marginTop: 9},
  chartCanvas: {
    height: 106,
    marginHorizontal: 8,
    overflow: 'hidden',
    backgroundColor: '#FFFCF8',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#ECEDE9',
  },
  gridOne: {top: 24},
  gridTwo: {top: 52},
  gridThree: {top: 80},
  lineSegment: {
    position: 'absolute',
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.personal.accent,
    transformOrigin: 'left center',
  },
  lineOne: {
    left: '4%',
    top: 37,
    width: '18%',
    transform: [{rotate: '41deg'}],
  },
  lineTwo: {
    left: '21%',
    top: 82,
    width: '20%',
    transform: [{rotate: '-43deg'}],
  },
  lineThree: {
    left: '39%',
    top: 38,
    width: '20%',
    transform: [{rotate: '11deg'}],
  },
  lineFour: {
    left: '58%',
    top: 49,
    width: '19%',
    transform: [{rotate: '15deg'}],
  },
  lineFive: {
    left: '65%',
    top: 63,
    width: '18%',
    transform: [{rotate: '6deg'}],
  },
  lineSix: {
    left: '81%',
    top: 66,
    width: '18%',
    transform: [{rotate: '-22deg'}],
  },
  chartPoint: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.personal.accent,
    backgroundColor: colors.personal.background,
  },
  pointOne: {left: '3%', top: 33},
  pointTwo: {left: '17%', top: 77},
  pointThree: {left: '33%', top: 34},
  pointFour: {left: '49%', top: 45},
  pointFive: {left: '65%', top: 59},
  pointSix: {left: '81%', top: 62},
  pointSeven: {right: '3%', top: 42},
  chartEmotions: {
    position: 'absolute',
    top: 23,
    left: 5,
    right: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  chartLabels: {marginTop: -6, flexDirection: 'row'},
  chartLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 6,
    fontWeight: '700',
    color: colors.muted,
  },
  summary: {
    marginTop: 12,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#FFF9F0',
  },
  summaryTitle: {fontSize: 8, fontWeight: '900', color: '#5D5A55'},
  summaryText: {marginTop: 4, fontSize: 6, lineHeight: 10, color: colors.muted},
});
