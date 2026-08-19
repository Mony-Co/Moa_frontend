import {ImageSourcePropType} from 'react-native';
import {EmotionType} from '../types';
import anger from './emotions/anger.png';
import anxiety from './emotions/anxiety.png';
import calm from './emotions/calm.png';
import joy from './emotions/joy.png';
import sadness from './emotions/sadness.png';
import tired from './emotions/tired.png';

export const emotionImages: Record<EmotionType, ImageSourcePropType> = {
  joy: {uri: joy},
  sadness: {uri: sadness},
  anger: {uri: anger},
  anxiety: {uri: anxiety},
  calm: {uri: calm},
  tired: {uri: tired},
};
