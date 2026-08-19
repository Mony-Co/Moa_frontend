import {ImageSourcePropType} from 'react-native';
import {EmotionType} from '../types';

export const emotionImages: Record<EmotionType, ImageSourcePropType> = {
  joy: require('./emotions/joy.png'),
  sadness: require('./emotions/sadness.png'),
  anger: require('./emotions/anger.png'),
  anxiety: require('./emotions/anxiety.png'),
  calm: require('./emotions/calm.png'),
  tired: require('./emotions/tired.png'),
};
