import React from 'react';
import {render} from '@testing-library/react-native';
import {StatsView} from '../src/screens/StatsView';
import {useApp} from '../src/state/AppContext';
import {fetchPersonalFeed} from '../src/services/personalFeed';
import {Post} from '../src/types';

jest.mock('../src/state/AppContext', () => ({
  useApp: jest.fn(),
}));

jest.mock('../src/services/personalFeed', () => ({
  fetchPersonalFeed: jest.fn(),
}));

const mockedUseApp = jest.mocked(useApp);
const mockedFetchPersonalFeed = jest.mocked(fetchPersonalFeed);

function createRepresentativePost(
  recordDate: string,
  emotion: Post['emotion'],
): Post {
  return {
    id: `${recordDate}-${emotion}`,
    author: {id: 'user-1', nickname: '테스트 사용자'},
    emotion,
    tags: [],
    createdAt: `${recordDate}T12:00:00.000Z`,
    recordDate,
    representative: true,
    type: 'personal',
    reactions: {like: [], support: [], hug: []},
  };
}

describe('StatsView', () => {
  beforeEach(() => {
    mockedFetchPersonalFeed.mockReset();
  });

  it('대표 감정이 없는 날은 미지정으로 표시하고 막대를 숨긴다', async () => {
    mockedUseApp.mockReturnValue({
      representativeEmotions: {},
    } as ReturnType<typeof useApp>);
    mockedFetchPersonalFeed.mockResolvedValue([]);

    const view = await render(<StatsView />);

    expect(view.getByText('이번 주 감정 흐름')).toBeOnTheScreen();
    expect(
      view.getByText('대표 감정을 기준으로 보여주는 막대 그래프예요.'),
    ).toBeOnTheScreen();
    expect(view.getByLabelText('이번 주 감정 점수 막대 그래프')).toBeOnTheScreen();
    expect(view.getByTestId('emotion-flow-period')).toHaveStyle({
      fontSize: 9,
    });
    expect(view.getByLabelText('감정 점수 세로축')).toBeOnTheScreen();
    expect(view.queryByText('중앙 점선 = 기준선 (3점)')).toBeNull();
    expect(view.queryByTestId('emotion-flow-baseline')).toBeNull();
    expect(
      view.queryByText('최근 7일에는 평온한 날이 가장 많았어요'),
    ).toBeNull();
    expect(await view.findAllByText('미지정')).toHaveLength(7);
    expect(view.getByTestId('emotion-score-legend-joy')).toBeOnTheScreen();
    expect(view.getByTestId('emotion-score-legend-anger')).toBeOnTheScreen();
    expect(
      view.getByTestId('emotion-score-legend-row-0').props.children,
    ).toHaveLength(3);
    expect(
      view.getByTestId('emotion-score-legend-row-1').props.children,
    ).toHaveLength(3);
    expect(view.queryByTestId('emotion-flow-bar-0')).toBeNull();
  });

  it('DB에서 받은 대표 감정 점수를 막대 높이로 표시한다', async () => {
    mockedUseApp.mockReturnValue({
      representativeEmotions: {},
    } as ReturnType<typeof useApp>);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const toDateKey = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        '0',
      )}-${String(date.getDate()).padStart(2, '0')}`;
    mockedFetchPersonalFeed.mockResolvedValue([
      createRepresentativePost(toDateKey(yesterday), 'joy'),
      createRepresentativePost(toDateKey(today), 'calm'),
    ]);

    const view = await render(<StatsView />);

    expect(await view.findByTestId('emotion-flow-bar-5')).toHaveStyle({
      top: 20,
      height: 110,
    });
    expect(view.getByTestId('emotion-flow-bar-6')).toHaveStyle({
      top: 42,
      height: 88,
    });
    expect(view.getAllByText('미지정')).toHaveLength(5);
    expect(view.getByTestId('emotion-score-legend-joy')).toBeOnTheScreen();
    expect(view.getByTestId('emotion-score-legend-calm')).toBeOnTheScreen();
    expect(view.getByTestId('emotion-score-legend-tired')).toBeOnTheScreen();
    expect(view.getByTestId('emotion-score-legend-joy')).toHaveStyle({
      backgroundColor: '#FFF4ED',
    });
    expect(view.getByTestId('emotion-score-legend-calm')).toHaveStyle({
      backgroundColor: '#FFF4ED',
    });
  });

  it('대표 감정을 불러오지 못하면 다시 시도할 수 있다', async () => {
    mockedUseApp.mockReturnValue({
      representativeEmotions: {},
    } as ReturnType<typeof useApp>);
    mockedFetchPersonalFeed.mockRejectedValue(new Error('네트워크 오류'));

    const view = await render(<StatsView />);

    expect(
      await view.findByText('대표 감정을 불러오지 못했어요.'),
    ).toBeOnTheScreen();
    expect(view.getByLabelText('대표 감정 다시 불러오기')).toBeOnTheScreen();
  });
});
