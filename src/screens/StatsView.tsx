import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {CalendarDays, TrendingUp} from 'lucide-react-native';
import {colors} from '../theme';

const days = Array.from({length: 35}, (_, index) =>
  index < 1 || index > 30 ? '' : String(index),
);
const emotionByDay: Record<string, string> = {
  '22': '😌',
  '23': '😊',
  '24': '😢',
  '25': '😌',
  '26': '🥱',
  '27': '😊',
  '28': '😌',
  '29': '🥺',
};

export function StatsView() {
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
          <Text style={styles.month}>2026년 6월</Text>
        </View>
        <View style={styles.weekRow}>
          {['일', '월', '화', '수', '목', '금', '토'].map(day => (
            <Text key={day} style={styles.weekLabel}>
              {day}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {days.map((day, index) => {
            const selected = day === '27';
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
                  {emotionByDay[day] ? (
                    <Text style={styles.calendarEmotion}>
                      {emotionByDay[day]}
                    </Text>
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
            <Text style={styles.cardTitle}>이번 주 감정 흐름 분석</Text>
          </View>
          <View style={styles.periodBadge}>
            <Text style={styles.periodBadgeText}>6월 22일 - 6월 28일</Text>
          </View>
        </View>
        <Text style={styles.chartSubtitle}>기록 횟수와 대표 감정의 흐름</Text>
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
            {[
              styles.pointOne,
              styles.pointTwo,
              styles.pointThree,
              styles.pointFour,
              styles.pointFive,
              styles.pointSix,
            ].map((pointStyle, index) => (
              <View
                key={`point-${index}`}
                style={[styles.chartPoint, pointStyle]}
              />
            ))}
          </View>
          <View style={styles.chartEmotions}>
            {['😊', '😢', '😌', '🥱', '😌', '😊'].map((emotion, index) => (
              <Text key={`${emotion}-${index}`} style={styles.chartEmotion}>
                {emotion}
              </Text>
            ))}
          </View>
          <View style={styles.chartLabels}>
            {['월', '화', '수', '목', '금', '토', '일'].map(day => (
              <Text key={day} style={styles.chartLabel}>
                {day}
              </Text>
            ))}
          </View>
        </View>
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>이번 주에는 평온한 날이 가장 많았어요</Text>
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
  calendarEmotion: {marginTop: 3, fontSize: 12},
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
    left: '76%',
    top: 63,
    width: '19%',
    transform: [{rotate: '6deg'}],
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
  pointTwo: {left: '20%', top: 77},
  pointThree: {left: '38%', top: 34},
  pointFour: {left: '57%', top: 45},
  pointFive: {left: '75%', top: 59},
  pointSix: {right: '3%', top: 65},
  chartEmotions: {
    position: 'absolute',
    top: 23,
    left: 5,
    right: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  chartEmotion: {fontSize: 11},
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
