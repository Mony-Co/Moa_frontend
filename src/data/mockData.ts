import {Emotion, Group, Post, Question, User} from '../types';

export const EMOTIONS: Emotion[] = [
  {type: 'joy', label: '기쁨', emoji: '😊', color: '#FE7F2D'},
  {type: 'sadness', label: '슬픔', emoji: '😢', color: '#86B3D1'},
  {type: 'anger', label: '화남', emoji: '😡', color: '#FFAAA6'},
  {type: 'anxiety', label: '불안', emoji: '🥺', color: '#FCCA46'},
  {type: 'calm', label: '평온', emoji: '😌', color: '#95D5B2'},
  {type: 'tired', label: '피곤', emoji: '🥱', color: '#FED7AA'},
];

export const CURRENT_USER: User = {id: 'user_me', nickname: '은정'};
const DOYUN: User = {id: 'user_doyun', nickname: '도윤'};
const JIWOO: User = {id: 'user_jiwoo', nickname: '지우'};
const MINSEO: User = {id: 'user_minseo', nickname: '민서'};

export const INITIAL_GROUPS: Group[] = [
  {
    id: 'group_1',
    name: '모아 메이트 🍃',
    inviteCode: 'MOA104',
    members: [CURRENT_USER, DOYUN, JIWOO, MINSEO],
  },
  {
    id: 'group_2',
    name: '삼총사 ⭐',
    inviteCode: 'TRIO33',
    members: [CURRENT_USER, JIWOO, DOYUN],
  },
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post_personal_1',
    author: CURRENT_USER,
    emotion: 'joy',
    content:
      '오랜만에 가고 싶었던 북카페에 다녀왔다. 따뜻한 카푸치노와 소설책까지, 완벽한 나만의 충전 시간.',
    tags: ['카페', '힐링', '독서'],
    createdAt: '2026-07-27T11:20:00+09:00',
    type: 'personal',
    reactions: {like: [], support: [], hug: []},
  },
  {
    id: 'post_personal_2',
    author: CURRENT_USER,
    emotion: 'calm',
    content:
      '창문 틈으로 불어오는 바람을 느끼며 가볍게 명상했다. 온전히 나에게 집중했던 평온한 순간.',
    tags: ['명상', '아침'],
    createdAt: '2026-07-26T08:15:00+09:00',
    type: 'personal',
    reactions: {like: [], support: [], hug: []},
  },
  {
    id: 'post_friend_1',
    author: DOYUN,
    emotion: 'joy',
    content:
      '오늘 드디어 자전거 종주 완료! 다리는 힘들지만 바람 맞으며 쉬는 이 순간이 정말 좋다.',
    tags: ['라이딩', '성공'],
    createdAt: '2026-07-27T14:30:00+09:00',
    type: 'friend_post',
    groupId: 'group_1',
    reactions: {like: ['user_jiwoo'], support: ['user_me'], hug: []},
  },
  {
    id: 'post_friend_2',
    author: JIWOO,
    emotion: 'tired',
    content: '월요일 오전을 버티는 중. 다들 오늘도 무사히 지나가길!',
    tags: ['피곤', '커피'],
    createdAt: '2026-07-27T09:10:00+09:00',
    type: 'friend_emotion',
    groupId: 'group_1',
    reactions: {like: [], support: [], hug: ['user_me', 'user_minseo']},
  },
];

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: 'question_1',
    groupId: 'group_1',
    asker: JIWOO,
    content: '오늘 지친 나에게 주고 싶은 작은 보상은 무엇인가요?',
    createdAt: '2026-07-27T10:00:00+09:00',
    recipientIds: [CURRENT_USER.id, DOYUN.id],
    answerCount: 2,
  },
];
