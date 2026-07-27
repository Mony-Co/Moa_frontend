import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {EMOTIONS} from '../data/mockData';
import {EmotionType} from '../types';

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
      <Text style={compact ? styles.compactEmoji : styles.emoji}>
        {config.emoji}
      </Text>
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
  emoji: {fontSize: 17},
  compactEmoji: {fontSize: 14},
  label: {fontSize: 12, fontWeight: '800'},
});
