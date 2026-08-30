import React from 'react';
import {act, fireEvent, render, waitFor} from '@testing-library/react-native';
import { FeedView } from '../src/screens/FeedView';
import {
  clearRepresentativeEmotion,
  fetchPersonalFeed,
  selectRepresentativeEmotion,
} from '../src/services/personalFeed';
import { useApp } from '../src/state/AppContext';
import { Post } from '../src/types';

jest.mock('../src/services/personalFeed', () => ({
  clearRepresentativeEmotion: jest.fn(),
  fetchPersonalFeed: jest.fn(),
  selectRepresentativeEmotion: jest.fn(),
}));

jest.mock('../src/state/AppContext', () => ({
  useApp: jest.fn(),
}));

const mockedFetchPersonalFeed = jest.mocked(fetchPersonalFeed);
const mockedClearRepresentativeEmotion = jest.mocked(
  clearRepresentativeEmotion,
);
const mockedSelectRepresentativeEmotion = jest.mocked(
  selectRepresentativeEmotion,
);
const mockedUseApp = jest.mocked(useApp);

describe('FeedView', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-08-13T12:00:00'));
    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      posts: [],
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    mockedSelectRepresentativeEmotion.mockResolvedValue(undefined);
    mockedClearRepresentativeEmotion.mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('개인 기록을 작성 날짜별 섹션으로 묶어 보여준다', async () => {
    mockedFetchPersonalFeed.mockResolvedValue([
      createPersonalPost('personal-1', '2026-08-12', '첫 번째 기록'),
      createPersonalPost('personal-2', '2026-08-12', '같은 날의 두 번째 기록'),
      createPersonalPost('personal-3', '2026-08-10', '다른 날의 기록'),
    ]);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    expect(
      await view.findByTestId('personal-date-summary-2026-08-12'),
    ).toHaveTextContent('8월 12일');
    expect(
      view.getByTestId('personal-date-summary-2026-08-10'),
    ).toHaveTextContent('8월 10일');
    expect(view.getAllByTestId('personal-date-section')).toHaveLength(2);
    expect(view.queryByTestId('personal-date-range-summary')).toBeNull();
  });

  it('개인 피드 목록을 당겨서 새로고침한다', async () => {
    mockedFetchPersonalFeed.mockResolvedValue([
      createPersonalPost(
        'personal-before-refresh',
        '2026-08-12',
        '새로고침 전 기록',
      ),
    ]);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    await view.findByText('새로고침 전 기록');
    const requestCountBeforeRefresh = mockedFetchPersonalFeed.mock.calls.length;
    let resolveRefresh: (posts: Post[]) => void = () => undefined;
    mockedFetchPersonalFeed.mockImplementationOnce(
      () =>
        new Promise<Post[]>(resolve => {
          resolveRefresh = resolve;
        }),
    );
    const refreshControl = view.getByTestId('personal-feed-scroll').props
      .refreshControl;
    let refreshPromise: Promise<void> | undefined;
    await act(async () => {
      refreshPromise = refreshControl.props.onRefresh();
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        view.getByTestId('personal-feed-scroll').props.contentContainerStyle,
      ).toEqual(
        expect.arrayContaining([expect.objectContaining({paddingTop: 56})]),
      );
    });
    await act(async () => {
      resolveRefresh([
        createPersonalPost(
          'personal-after-refresh',
          '2026-08-12',
          '새로고침 후 기록',
        ),
      ]);
      await refreshPromise;
    });

    await waitFor(() => {
      expect(mockedFetchPersonalFeed).toHaveBeenCalledTimes(
        requestCountBeforeRefresh + 1,
      );
      expect(view.getByText('새로고침 후 기록')).toBeOnTheScreen();
    });
  });

  it('조회 기간의 연월을 직접 입력하거나 목록에서 선택해 변경한다', async () => {
    mockedFetchPersonalFeed.mockResolvedValue([]);

    const view = await render(
      <FeedView calendarOpen onCalendarOpenChange={jest.fn()} />,
    );

    await fireEvent.press(view.getByLabelText('연월 수정'));
    expect(view.getByLabelText('조회 연도 입력')).toHaveDisplayValue('2026');

    const monthInput = view.getByLabelText('조회 월 입력');
    await fireEvent.changeText(monthInput, '7');
    await fireEvent(monthInput, 'blur');

    expect(view.getByLabelText('7월 1일')).toBeOnTheScreen();

    await fireEvent.press(view.getByLabelText('조회 월 선택 목록 열기'));
    expect(view.getByTestId('조회 월 선택 목록')).toBeOnTheScreen();
    await fireEvent.press(view.getByLabelText('8월 선택'));

    expect(view.getByLabelText('8월 1일')).toBeOnTheScreen();
  });

  it('조회 기간 선택을 적용하지 않고 X 버튼으로 닫을 수 있다', async () => {
    mockedFetchPersonalFeed.mockResolvedValue([]);
    const onCalendarOpenChange = jest.fn();

    const view = await render(
      <FeedView calendarOpen onCalendarOpenChange={onCalendarOpenChange} />,
    );

    await fireEvent.press(view.getByLabelText('조회 기간 선택 닫기'));

    expect(onCalendarOpenChange).toHaveBeenCalledWith(false);
  });

  it('날짜 헤더의 감정 이모지로 최신 글을 대표 감정으로 지정하거나 해제한다', async () => {
    const posts = [
      createPersonalPost(
        'personal-older',
        '2026-08-12',
        '먼저 쓴 기쁨',
        'joy',
        9,
      ),
      createPersonalPost(
        'personal-calm',
        '2026-08-12',
        '평온한 기록',
        'calm',
        13,
      ),
      createPersonalPost(
        'personal-newer',
        '2026-08-12',
        '나중에 쓴 기쁨',
        'joy',
        18,
      ),
    ];
    const toggleRepresentativeEmotion = jest.fn();
    const clearRepresentativeEmotionState = jest.fn();
    mockedFetchPersonalFeed.mockResolvedValue(posts);
    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      posts: [],
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion,
      clearRepresentativeEmotion: clearRepresentativeEmotionState,
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    await view.findByTestId('personal-date-summary-2026-08-12');
    await fireEvent.press(
      view.getByTestId('representative-emotion-button-2026-08-12-joy'),
    );
    await waitFor(() => {
      expect(mockedSelectRepresentativeEmotion).toHaveBeenCalledWith(
        'personal-newer',
      );
      expect(toggleRepresentativeEmotion).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'personal-newer' }),
      );
    });

    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      posts: [],
      questions: [],
      representativeEmotions: {
        '2026-08-12': { postId: 'personal-newer', emotion: 'joy' },
      },
      toggleRepresentativeEmotion,
      clearRepresentativeEmotion: clearRepresentativeEmotionState,
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    await view.rerender(<FeedView onCalendarOpenChange={jest.fn()} />);

    const selectedEmotion = view.getByTestId(
      'representative-emotion-button-2026-08-12-joy',
    );
    expect(selectedEmotion.props.accessibilityState).toMatchObject({
      selected: true,
    });
    expect(
      view.getByTestId('representative-emotion-crown-2026-08-12-joy'),
    ).toHaveTextContent('👑');
    expect(
      view.queryByTestId('representative-emotion-crown-2026-08-12-calm'),
    ).toBeNull();
    await fireEvent.press(selectedEmotion);
    await waitFor(() => {
      expect(mockedClearRepresentativeEmotion).toHaveBeenCalledWith(
        'personal-newer',
      );
      expect(clearRepresentativeEmotionState).toHaveBeenCalledWith(
        '2026-08-12',
      );
    });
  });

  it('게시글 메뉴의 수정을 누르면 작성 탭 편집을 시작한다', async () => {
    const beginPersonalPostEdit = jest.fn();
    const post = createPersonalPost(
      'personal-edit',
      '2026-08-12',
      '수정할 기록',
    );
    mockedFetchPersonalFeed.mockResolvedValue([post]);
    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      posts: [],
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
      beginPersonalPostEdit,
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    await view.findByText('수정할 기록');
    await fireEvent.press(view.getByLabelText('게시물 메뉴'));
    await fireEvent.press(view.getByText('수정'));

    expect(beginPersonalPostEdit).toHaveBeenCalledWith(post);
  });

  it('조회 기간 선택 달력에 날짜별 대표 감정 이미지를 표시하지 않는다', async () => {
    mockedFetchPersonalFeed.mockResolvedValue([]);
    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      posts: [],
      questions: [],
      representativeEmotions: {
        '2026-08-12': { postId: 'personal-1', emotion: 'calm' },
      },
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(
      <FeedView calendarOpen onCalendarOpenChange={jest.fn()} />,
    );

    expect(view.queryByLabelText('calm 감정 이미지')).toBeNull();
  });
});

function createPersonalPost(
  id: string,
  recordDate: string,
  content: string,
  emotion: Post['emotion'] = 'joy',
  hour = 9,
) {
  return {
    id,
    author: { id: 'user_me', nickname: '은정' },
    emotion,
    content,
    tags: [],
    createdAt: `${recordDate}T${String(hour).padStart(2, '0')}:00:00+09:00`,
    recordDate,
    type: 'personal' as const,
    reactions: { like: [], support: [], hug: [] },
  };
}
