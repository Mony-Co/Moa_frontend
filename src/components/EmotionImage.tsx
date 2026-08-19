import React from 'react';
import {Image, ImageStyle, StyleProp} from 'react-native';
import {emotionImages} from '../assets/emotionImages';
import {EmotionType} from '../types';

export function EmotionImage({
  emotion,
  size,
  style,
}: {
  emotion: EmotionType;
  size: number;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      accessibilityLabel={`${emotion} 감정 이미지`}
      source={emotionImages[emotion]}
      resizeMode="contain"
      style={[{width: size, height: size}, style]}
    />
  );
}
