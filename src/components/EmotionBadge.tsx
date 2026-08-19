import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {EMOTIONS} from '../data/mockData';
import {EmotionType} from '../types';
import {EmotionImage} from './EmotionImage';

export function EmotionBadge({
  emotion,
  compact = false,
}: {
  emotion: EmotionType;
  compact?: boolean;
}) {
  const config = EMOTIONS.find(item => item.type === emotion) ?? EMOTIONS[0];

  return (
    <View
      style={[
        styles.badge,
        {backgroundColor: `${config.color}18`},
        compact && styles.compact,
      ]}>
      <EmotionImage emotion={emotion} size={compact ? 22 : 28} />
      <Text style={[styles.label, {color: config.color}]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  compact: {paddingHorizontal: 8, paddingVertical: 4},
  label: {fontSize: 12, fontWeight: '800'},
});
