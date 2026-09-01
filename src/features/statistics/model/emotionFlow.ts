import {EmotionType} from '../../../types';

export const FLOW_CHART_HEIGHT = 160;

export const emotionFlowScoreOrder: EmotionType[] = [
  'joy',
  'calm',
  'tired',
  'anxiety',
  'sadness',
  'anger',
];

export const emotionFlowScoreLevels = [5, 4, 3, 2, 1, 0] as const;

const emotionLabels: Record<EmotionType, string> = {
  joy: '기쁨',
  sadness: '슬픔',
  anger: '화남',
  anxiety: '불안',
  calm: '평온',
  tired: '피곤',
};

const emotionScores: Record<EmotionType, number> = {
  joy: 5,
  calm: 4,
  tired: 2.5,
  anxiety: 2,
  sadness: 1,
  anger: 1,
};

const chartPaddingY = 20;
const minimumScore = 0;
const maximumScore = 5;

export function getEmotionLabel(emotion: EmotionType) {
  return emotionLabels[emotion];
}

export function getEmotionScore(emotion: EmotionType) {
  return emotionScores[emotion];
}

export function getEmotionFlowY(emotion: EmotionType) {
  return getScoreFlowY(getEmotionScore(emotion));
}

export function getEmotionBarLayout(emotion: EmotionType) {
  const originY = getScoreFlowY(0);
  const emotionY = getEmotionFlowY(emotion);

  return {
    top: emotionY,
    height: originY - emotionY,
  };
}

export function getScoreFlowY(score: number) {
  const chartHeight = FLOW_CHART_HEIGHT - chartPaddingY * 2;
  const normalizedScore = Math.min(maximumScore, Math.max(minimumScore, score));

  return (
    chartPaddingY +
    ((maximumScore - normalizedScore) / (maximumScore - minimumScore)) *
      chartHeight
  );
}
