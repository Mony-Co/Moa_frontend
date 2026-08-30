import React, {useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react-native';
import {EmotionImage} from '../components/EmotionImage';
import {
  buildCalendarDays,
  formatShortDate,
  getRecentDates,
  toDateKey,
  WEEKDAYS,
} from '../features/statistics/model/calendar';
import {useWeeklyRepresentativeEmotions} from '../features/statistics/hooks/useWeeklyRepresentativeEmotions';
import {
  emotionFlowScoreLevels,
  emotionFlowScoreOrder,
  FLOW_CHART_HEIGHT,
  getEmotionBarLayout,
  getEmotionFlowY,
  getEmotionLabel,
  getEmotionScore,
  getScoreFlowY,
} from '../features/statistics/model/emotionFlow';
import {useApp} from '../state/AppContext';
import {colors} from '../theme';

const EMOTION_SCORE_LEGEND_ROWS = [
  emotionFlowScoreOrder.slice(0, 3),
  emotionFlowScoreOrder.slice(3, 6),
];

export function StatsView() {
  const {representativeEmotions} = useApp();
  const [today] = useState(() => new Date());
  const [calendarDate, setCalendarDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const recentDates = useMemo(() => getRecentDates(today), [today]);
  const recentStart = recentDates[0];
  const recentEnd = recentDates[recentDates.length - 1];
  const weeklyStartDate = toDateKey(recentStart);
  const weeklyEndDate = toDateKey(recentEnd);
  const {
    emotionsByDate: weeklyRepresentativeEmotions,
    retry: retryWeeklyRepresentativeEmotions,
    status: weeklyRepresentativeEmotionStatus,
  } = useWeeklyRepresentativeEmotions(weeklyStartDate, weeklyEndDate);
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
  const weeklyEmotions = useMemo(
    () =>
      recentDates.map(
        date => weeklyRepresentativeEmotions[toDateKey(date)] ?? null,
      ),
    [recentDates, weeklyRepresentativeEmotions],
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
            <Text style={styles.cardTitle}>이번 주 감정 흐름</Text>
          </View>
          <View style={styles.periodBadge}>
            <Text testID="emotion-flow-period" style={styles.periodBadgeText}>
              {formatShortDate(recentStart)} - {formatShortDate(recentEnd)}
            </Text>
          </View>
        </View>
        <Text style={styles.chartSubtitle}>
          대표 감정을 기준으로 보여주는 막대 그래프예요.
        </Text>
        <View style={styles.chart}>
          <View style={styles.chartLayout}>
            <View
              accessibilityLabel="감정 점수 세로축"
              style={styles.chartYAxis}>
              {emotionFlowScoreLevels.map(score => (
                <Text
                  key={score}
                  style={[
                    styles.chartAxisLabel,
                    {top: getScoreFlowY(score) - 6},
                  ]}>
                  {score}점
                </Text>
              ))}
            </View>
            <View style={styles.chartPlot}>
              <View style={styles.chartCanvas}>
                {emotionFlowScoreLevels.map(score => (
                  <View
                    key={score}
                    style={[styles.gridLine, {top: getScoreFlowY(score)}]}
                  />
                ))}
                <View
                  accessibilityLabel="이번 주 감정 점수 막대 그래프"
                  style={styles.chartBarColumns}>
                  {weeklyEmotions.map((emotion, index) =>
                    emotion ? (
                      <View key={`${emotion}-${index}`} style={styles.chartBarColumn}>
                        <View
                          testID={`emotion-flow-bar-${index}`}
                          style={[
                            styles.chartBar,
                            getEmotionBarLayout(emotion),
                          ]}
                        />
                        <View
                          pointerEvents="none"
                          accessibilityLabel={`${
                            WEEKDAYS[recentDates[index].getDay()]
                          } ${getEmotionLabel(emotion)} ${getEmotionScore(
                            emotion,
                          )}점`}
                          style={[
                            styles.chartEmotionMarker,
                            {top: getEmotionFlowY(emotion) - 16},
                          ]}>
                          <EmotionImage emotion={emotion} size={24} />
                        </View>
                      </View>
                    ) : (
                      <View key={`unselected-${index}`} style={styles.chartBarColumn} />
                    ),
                  )}
                </View>
                {weeklyRepresentativeEmotionStatus === 'loading' ? (
                  <View style={styles.chartStatusOverlay}>
                    <Text style={styles.chartStatusText}>
                      대표 감정을 불러오는 중이에요.
                    </Text>
                  </View>
                ) : null}
                {weeklyRepresentativeEmotionStatus === 'error' ? (
                  <View style={styles.chartStatusOverlay}>
                    <Text style={styles.chartStatusText}>
                      대표 감정을 불러오지 못했어요.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="대표 감정 다시 불러오기"
                      onPress={retryWeeklyRepresentativeEmotions}
                      style={styles.chartRetryButton}>
                      <Text style={styles.chartRetryText}>다시 시도</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
              <View style={styles.chartDayColumns}>
                {recentDates.map((date, index) => (
                  <View key={toDateKey(date)} style={styles.chartDayColumn}>
                    <Text style={styles.chartDayLabel}>
                      {WEEKDAYS[date.getDay()]}
                    </Text>
                    {weeklyRepresentativeEmotionStatus === 'ready' &&
                    !weeklyEmotions[index] ? (
                      <Text
                        testID={`emotion-flow-unselected-${index}`}
                        style={styles.chartDayMissingLabel}>
                        미지정
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
        <View style={styles.chartLegend}>
          {EMOTION_SCORE_LEGEND_ROWS.map((emotions, rowIndex) => (
            <View
              key={`emotion-score-legend-row-${rowIndex}`}
              testID={`emotion-score-legend-row-${rowIndex}`}
              style={styles.chartLegendRow}>
              {emotions.map(emotion => {
                const isHighlighted = weeklyEmotions.includes(emotion);

                return (
                  <View
                    key={emotion}
                    testID={`emotion-score-legend-${emotion}`}
                    style={[
                      styles.chartLegendItem,
                      isHighlighted && styles.chartLegendItemHighlighted,
                    ]}>
                    <EmotionImage emotion={emotion} size={15} />
                    <Text style={styles.chartLegendText}>
                      {getEmotionLabel(emotion)}{' '}
                      <Text
                        style={[
                          styles.chartLegendScore,
                          isHighlighted && styles.chartLegendScoreHighlighted,
                        ]}>
                        {getEmotionScore(emotion)}점
                      </Text>
                    </Text>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: 30},
  card: {
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#EEEAE3',
    backgroundColor: colors.white,
  },
  chartCard: {
    marginTop: 14,
    padding: 15,
    borderRadius: 15,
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
  cardTitle: {fontSize: 12, fontWeight: '900', color: colors.ink},
  monthNavigation: {flexDirection: 'row', alignItems: 'center', gap: 2},
  monthButton: {
    width: 31,
    height: 31,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  month: {fontSize: 10, fontWeight: '800', color: '#666762'},
  weekRow: {marginTop: 15, flexDirection: 'row'},
  weekLabel: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: 8,
    fontWeight: '700',
    color: colors.muted,
  },
  grid: {marginTop: 4, flexDirection: 'row', flexWrap: 'wrap'},
  cell: {
    width: '14.285%',
    height: 47,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCell: {
    width: 40,
    height: 45,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.personal.accent,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.personal.soft,
  },
  dayNumber: {fontSize: 12, lineHeight: 14, color: '#72736F'},
  sunday: {color: '#EE7A8D'},
  saturday: {color: '#67A9BE'},
  periodBadge: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 7,
    backgroundColor: colors.personal.soft,
  },
  periodBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.personal.accent,
  },
  chartSubtitle: {marginTop: 5, fontSize: 8, color: colors.muted},
  chart: {marginTop: 9},
  chartLayout: {flexDirection: 'row'},
  chartYAxis: {
    width: 34,
    height: FLOW_CHART_HEIGHT,
    position: 'relative',
  },
  chartAxisLabel: {
    position: 'absolute',
    right: 5,
    fontSize: 8,
    color: colors.muted,
  },
  chartPlot: {flex: 1},
  chartCanvas: {
    height: FLOW_CHART_HEIGHT,
    overflow: 'hidden',
    backgroundColor: '#FFFCF8',
  },
  chartBarColumns: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
  },
  chartBarColumn: {
    flex: 1,
    alignItems: 'center',
  },
  chartBar: {
    position: 'absolute',
    width: 12,
    borderRadius: 6,
    backgroundColor: colors.personal.accent,
  },
  chartStatusOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#FFFCF8E6',
  },
  chartStatusText: {fontSize: 9, fontWeight: '700', color: colors.muted},
  chartRetryButton: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: colors.personal.soft,
  },
  chartRetryText: {
    fontSize: 8,
    fontWeight: '800',
    color: colors.personal.accent,
  },
  chartEmotionMarker: {
    position: 'absolute',
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    backgroundColor: colors.white,
    shadowColor: '#6B6258',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#ECEDE9',
  },
  chartDayColumns: {
    marginTop: 7,
    flexDirection: 'row',
  },
  chartDayColumn: {
    flex: 1,
    alignItems: 'center',
  },
  chartDayLabel: {fontSize: 8, color: colors.muted},
  chartDayMissingLabel: {marginTop: 2, fontSize: 7, color: '#A59F96'},
  chartLegend: {
    marginTop: 14,
    gap: 8,
  },
  chartLegendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  chartLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    backgroundColor: colors.white,
  },
  chartLegendItemHighlighted: {
    borderColor: '#FFC8B5',
    backgroundColor: '#FFF4ED',
  },
  chartLegendText: {fontSize: 8, fontWeight: '800', color: colors.body},
  chartLegendScore: {color: colors.muted},
  chartLegendScoreHighlighted: {color: colors.personal.accent},
});
