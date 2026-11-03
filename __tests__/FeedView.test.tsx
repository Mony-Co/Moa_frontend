import React from 'react';
import {act, fireEvent, render, waitFor, within} from '@testing-library/react-native';
import { FeedView } from '../src/screens/FeedView';
import {
  clearRepresentativeEmotion,
  fetchPersonalFeed,
  selectRepresentativeEmotion,
} from '../src/services/personalFeed';
import { useApp } from '../src/state/AppContext';
import {useFriendGroupFeed} from '../src/features/friend-feed/hooks/useFriendGroupFeed';
import {useFriendQuestions} from '../src/features/friend-feed/hooks/useFriendQuestions';
import {fetchFriendComments} from '../src/features/friend-feed/api/friendCommentApi';
import {colors} from '../src/theme';
import { Post, Question } from '../src/types';

jest.mock('../src/services/personalFeed', () => ({
  clearRepresentativeEmotion: jest.fn(),
  fetchPersonalFeed: jest.fn(),
  selectRepresentativeEmotion: jest.fn(),
}));

jest.mock('../src/state/AppContext', () => ({
  useApp: jest.fn(),
}));

jest.mock('../src/features/friend-feed/hooks/useFriendGroupFeed', () => ({
  useFriendGroupFeed: jest.fn(),
}));

jest.mock('../src/features/friend-feed/hooks/useFriendQuestions', () => ({
  useFriendQuestions: jest.fn(),
}));
jest.mock('../src/features/friend-feed/api/friendCommentApi', () => ({
  fetchFriendComments: jest.fn(), createFriendComment: jest.fn(),
  updateFriendComment: jest.fn(), deleteFriendComment: jest.fn(),
}));

const mockedFetchPersonalFeed = jest.mocked(fetchPersonalFeed);
const mockedClearRepresentativeEmotion = jest.mocked(
  clearRepresentativeEmotion,
);
const mockedSelectRepresentativeEmotion = jest.mocked(
  selectRepresentativeEmotion,
);
const mockedUseApp = jest.mocked(useApp);
const mockedUseFriendGroupFeed = jest.mocked(useFriendGroupFeed);
const mockedUseFriendQuestions = jest.mocked(useFriendQuestions);
const mockedFetchFriendComments = jest.mocked(fetchFriendComments);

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
    mockedFetchFriendComments.mockResolvedValue([]);
    mockedUseFriendQuestions.mockReturnValue({
      questions: [],
      status: 'ready',
      error: null,
      isCreating: false,
      refresh: jest.fn(),
      create: jest.fn(),
    });
    mockedUseFriendGroupFeed.mockReturnValue({
      posts: [],
      status: 'ready',
      error: null,
      refresh: jest.fn(),
      refreshByPull: jest.fn(),
      isRefreshing: false,
      deletingPost: null,
      deleteError: null,
      isDeleting: false,
      requestDelete: jest.fn(),
      cancelDelete: jest.fn(),
      confirmDelete: jest.fn(),
      reactionError: null,
      reactionPendingPostId: null,
      selectReaction: jest.fn(),
      updateCommentCount: jest.fn(),
    });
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

  it('공유 피드와 질문 답변 탭에서 모두 당겨서 그룹 피드 재조회를 호출한다', async () => {
    const refreshByPull = jest.fn().mockResolvedValue(undefined);
    mockedUseApp.mockReturnValue({
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendGroupFeed.mockReturnValue({
      ...mockedUseFriendGroupFeed('group_1'),
      refreshByPull,
      isRefreshing: true,
    });

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    const scroll = view.getByTestId('friend-feed-scroll');
    expect(scroll.props.refreshControl.props.refreshing).toBe(true);
    expect(scroll.props.contentContainerStyle).toEqual(
      expect.arrayContaining([expect.objectContaining({paddingTop: 56})]),
    );

    await act(async () => scroll.props.refreshControl.props.onRefresh());
    await fireEvent.press(view.getByText('질문 답변'));
    expect(view.getByText('아직 등록된 질문이 없어요')).toBeOnTheScreen();
    await act(async () =>
      view.getByTestId('friend-feed-scroll').props.refreshControl.props.onRefresh(),
    );

    expect(refreshByPull).toHaveBeenCalledTimes(2);
  });

  it('질문 답변 탭에서 새로고침 오류를 표시한다', async () => {
    mockedUseApp.mockReturnValue({
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendGroupFeed.mockReturnValue({
      ...mockedUseFriendGroupFeed('group_1'),
      error: '네트워크 오류',
    });

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('질문 답변'));

    expect(view.getByText('아직 등록된 질문이 없어요')).toBeOnTheScreen();
    expect(view.getByText('네트워크 오류')).toBeOnTheScreen();
  });

  it('조회 기간의 연월을 선택 상자로만 변경한다', async () => {
    mockedFetchPersonalFeed.mockResolvedValue([]);

    const view = await render(
      <FeedView calendarOpen onCalendarOpenChange={jest.fn()} />,
    );

    expect(view.queryByLabelText('조회 연도 입력')).toBeNull();
    expect(view.queryByLabelText('조회 월 입력')).toBeNull();

    await fireEvent.press(view.getByLabelText('조회 연도 선택 목록 열기'));
    expect(view.getByTestId('조회 연도 선택 목록')).toHaveStyle({
      top: 28,
      left: 0,
      width: '100%',
    });
    await fireEvent.press(view.getByLabelText('2025년 선택'));
    expect(view.getByText('2025년')).toBeOnTheScreen();

    await fireEvent.press(view.getByLabelText('조회 월 선택 목록 열기'));
    expect(view.getByTestId('조회 월 선택 목록')).toHaveStyle({
      left: 0,
      width: '100%',
    });
    await fireEvent.press(view.getByLabelText('7월 선택'));

    expect(view.getByText('7월')).toBeOnTheScreen();
  });

  it('개인 피드 달력은 현재 조회 기간의 종료일이 속한 달을 연다', async () => {
    jest.setSystemTime(new Date('2026-09-04T12:00:00'));
    mockedFetchPersonalFeed.mockResolvedValue([]);

    const view = await render(
      <FeedView calendarOpen onCalendarOpenChange={jest.fn()} />,
    );

    await waitFor(() =>
      expect(view.getByText('9월')).toBeOnTheScreen(),
    );
    expect(
      view.getByLabelText('9월 4일').props.accessibilityState,
    ).toMatchObject({selected: true});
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

  it('조회 기간 선택 창 바깥을 누르면 닫는다', async () => {
    mockedFetchPersonalFeed.mockResolvedValue([]);
    const onCalendarOpenChange = jest.fn();

    const view = await render(
      <FeedView calendarOpen onCalendarOpenChange={onCalendarOpenChange} />,
    );

    await fireEvent.press(view.getByTestId('calendar-dismiss'));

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
    expect(
      within(
        view.getByTestId('representative-hint-2026-08-12'),
      ).getByText('대표 감정'),
    ).toBeOnTheScreen();
    expect(view.queryByText('오늘의 대표 감정 지정')).toBeNull();
    expect(
      view.getByTestId('personal-date-header-2026-08-12'),
    ).toHaveStyle({borderRadius: 12});
    expect(
      view.getByTestId('personal-date-divider-2026-08-12'),
    ).toHaveStyle({height: 1});
    expect(
      view.getByTestId('representative-emotion-list-2026-08-12'),
    ).toHaveStyle({
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      justifyContent: 'flex-end',
    });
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
      within(
        view.getByTestId('representative-emotion-summary-2026-08-12'),
      ).getByText('기쁨'),
    ).toBeOnTheScreen();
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

  it('대표 감정인 게시글 카드의 해제 버튼으로 삭제 요청을 보낸다', async () => {
    const post = createPersonalPost(
      'personal-representative',
      '2026-08-12',
      '대표 감정 기록',
      'joy',
    );
    const clearRepresentativeEmotionState = jest.fn();
    mockedFetchPersonalFeed.mockResolvedValue([post]);
    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      posts: [],
      questions: [],
      representativeEmotions: {
        '2026-08-12': {postId: 'personal-representative', emotion: 'joy'},
      },
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: clearRepresentativeEmotionState,
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    await view.findByTestId('representative-button-personal-representative');
    await fireEvent.press(
      view.getByTestId('representative-button-personal-representative'),
    );

    await waitFor(() => {
      expect(mockedClearRepresentativeEmotion).toHaveBeenCalledWith(
        'personal-representative',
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

  it('친구 피드에서 선택한 날짜 범위의 그룹 공유 글만 보여준다', async () => {
    const friendPosts = [
      createFriendPost('friend-today', '2026-08-13', '오늘의 공유 글'),
      createFriendPost('friend-week', '2026-08-12', '최근 7일 공유 글'),
      createFriendPost('friend-old', '2026-08-06', '지난달 공유 글'),
    ];
    mockedUseApp.mockReturnValue({
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '모아 메이트 🍃', members: []},
      posts: [],
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendGroupFeed.mockReturnValue({
      posts: friendPosts,
      status: 'ready',
      error: null,
      refresh: jest.fn(),
      refreshByPull: jest.fn(),
      isRefreshing: false,
      deletingPost: null,
      deleteError: null,
      isDeleting: false,
      requestDelete: jest.fn(),
      cancelDelete: jest.fn(),
      confirmDelete: jest.fn(),
      reactionError: null,
      reactionPendingPostId: null,
      selectReaction: jest.fn(),
      updateCommentCount: jest.fn(),
    });
    const onCalendarOpenChange = jest.fn();

    const view = await render(
      <FeedView calendarOpen onCalendarOpenChange={onCalendarOpenChange} />,
    );

    expect(view.getByText('오늘의 공유 글')).toBeOnTheScreen();
    expect(view.getByText('최근 7일 공유 글')).toBeOnTheScreen();
    expect(view.queryByText('지난달 공유 글')).toBeNull();
    expect(view.queryByText('다른 그룹 글')).toBeNull();
    expect(view.getByText('최근 7일').parent).toHaveStyle({
      backgroundColor: colors.friends.soft,
    });
    expect(view.getByLabelText('조회 기간 적용')).toHaveStyle({
      backgroundColor: colors.friends.accent,
    });

    await fireEvent.press(view.getByText('오늘'));
    await fireEvent.press(view.getByText('적용하기'));

    await waitFor(() => {
      expect(view.getByText('오늘의 공유 글')).toBeOnTheScreen();
      expect(view.queryByText('최근 7일 공유 글')).toBeNull();
      expect(onCalendarOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it('공감 선택 창을 다른 게시글이나 피드 바깥 터치로 닫는다', async () => {
    mockedUseApp.mockReturnValue({
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      representativeEmotions: {},
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendGroupFeed.mockReturnValue({
      posts: [
        createFriendPost('first', '2026-08-13', '첫 번째 글'),
        createFriendPost('second', '2026-08-13', '두 번째 글'),
      ],
      status: 'ready',
      error: null,
      refresh: jest.fn(),
      refreshByPull: jest.fn(),
      isRefreshing: false,
      deletingPost: null,
      deleteError: null,
      isDeleting: false,
      requestDelete: jest.fn(),
      cancelDelete: jest.fn(),
      confirmDelete: jest.fn(),
      reactionError: null,
      reactionPendingPostId: null,
      selectReaction: jest.fn(),
      updateCommentCount: jest.fn(),
    });

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    const buttons = view.getAllByLabelText('공감 반응 선택');
    await fireEvent.press(buttons[0]);
    expect(view.getByLabelText('좋아요 반응 선택')).toBeOnTheScreen();

    await fireEvent.press(buttons[1]);
    expect(view.getAllByLabelText('좋아요 반응 선택')).toHaveLength(1);

    await fireEvent(view.getByTestId('friend-feed-scroll'), 'touchStart');
    expect(view.queryByLabelText('좋아요 반응 선택')).toBeNull();
  });

  it('질문 답변 탭은 선택한 조회 기간의 질문만 보여주고 배지에도 반영한다', async () => {
    const question = (id: string, createdAt: string, groupId = 'group_1'): Question => ({
      id, groupId, asker: {id: 'friend', nickname: '친구'}, content: id,
      createdAt, recipientIds: ['user_me'], answerCount: 0,
    });
    const questions = [
      question('오늘 질문', '2026-08-13T23:59:00+09:00'),
      question('이번 주 질문', '2026-08-07T00:00:00+09:00'),
      question('기간 밖 질문', '2026-08-06T23:59:00+09:00'),
      question('다른 그룹 질문', '2026-08-13T12:00:00+09:00', 'group_2'),
    ];
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      representativeEmotions: {},
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendQuestions.mockReturnValue({
      questions, status: 'ready', error: null, isCreating: false,
      refresh: jest.fn(), create: jest.fn(),
    });

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('질문 답변'));
    expect(view.getByText('오늘 질문')).toBeOnTheScreen();
    expect(view.getByText('이번 주 질문')).toBeOnTheScreen();
    expect(view.queryByText('기간 밖 질문')).toBeNull();
    expect(view.queryByText('다른 그룹 질문')).toBeNull();
    expect(view.getByTestId('question-count-badge')).toHaveTextContent('2');

    await view.rerender(<FeedView calendarOpen onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('오늘'));
    await fireEvent.press(view.getByText('적용하기'));
    expect(view.getByText('오늘 질문')).toBeOnTheScreen();
    expect(view.queryByText('이번 주 질문')).toBeNull();
    expect(view.getByTestId('question-count-badge')).toHaveTextContent('1');
  });

  it('현재 그룹의 질문이 조회 기간 밖에만 있으면 기간별 빈 상태를 보여준다', async () => {
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      representativeEmotions: {},
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendQuestions.mockReturnValue({
      questions: [{
        id: 'old', groupId: 'group_1', asker: {id: 'friend', nickname: '친구'},
        content: '지난 질문', createdAt: '2026-08-06T23:59:00+09:00',
        recipientIds: ['user_me'], answerCount: 0,
      }],
      status: 'ready', error: null, isCreating: false,
      refresh: jest.fn(), create: jest.fn(),
    });

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('질문 답변'));
    expect(view.getByText('선택한 기간에 질문이 없어요')).toBeOnTheScreen();
    expect(view.queryByText('지난 질문')).toBeNull();
    expect(view.queryByTestId('question-count-badge')).toBeNull();
  });

  it('친구 피드의 댓글 버튼을 누르면 게시글 상세로 이동하고 돌아온다', async () => {
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      questions: [], representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(), clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(), toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendGroupFeed.mockReturnValue({
      ...mockedUseFriendGroupFeed('group_1'),
      posts: [createFriendPost('2', '2026-08-13', '친구 글')],
    });
    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByLabelText('댓글 0개 보기'));
    expect(mockedFetchFriendComments).toHaveBeenCalledWith('group_1', '2');
    expect(view.getByTestId('friend-post-detail')).toBeOnTheScreen();
    expect(view.getByText('피드 상세')).toBeOnTheScreen();
    expect(view.queryByTestId('friend-feed-scroll')).toBeNull();
    await fireEvent.press(view.getByLabelText('피드로 돌아가기'));
    expect(view.getByTestId('friend-feed-scroll')).toBeOnTheScreen();
  });

  it('친구 피드에서 작성자 본인 글에만 수정·삭제 메뉴를 보여준다', async () => {
    const ownPost = {
      ...createFriendPost('own-post', '2026-08-13', '내가 쓴 글'),
      authorOwned: true,
    };
    const otherPost = {
      ...createFriendPost('other-post', '2026-08-13', '친구가 쓴 글'),
      authorOwned: false,
    };
    const beginFriendPostEdit = jest.fn();
    const requestDelete = jest.fn();
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
      beginFriendPostEdit,
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendGroupFeed.mockReturnValue({
      posts: [ownPost, otherPost],
      status: 'ready',
      error: null,
      refresh: jest.fn(),
      refreshByPull: jest.fn(),
      isRefreshing: false,
      deletingPost: null,
      deleteError: null,
      isDeleting: false,
      requestDelete,
      cancelDelete: jest.fn(),
      confirmDelete: jest.fn(),
      reactionError: null,
      reactionPendingPostId: null,
      selectReaction: jest.fn(),
      updateCommentCount: jest.fn(),
    });

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    expect(view.getByText('내가 쓴 글')).toBeOnTheScreen();
    expect(view.getByText('친구가 쓴 글')).toBeOnTheScreen();
    expect(view.getAllByLabelText('게시물 메뉴')).toHaveLength(1);

    await fireEvent.press(view.getByLabelText('게시물 메뉴'));
    expect(view.getByText('수정')).toBeOnTheScreen();
    expect(view.getByText('삭제')).toBeOnTheScreen();
    await fireEvent.press(view.getByText('수정'));
    expect(beginFriendPostEdit).toHaveBeenCalledWith(ownPost);

    await fireEvent.press(view.getByLabelText('게시물 메뉴'));
    await fireEvent.press(view.getByText('삭제'));
    expect(requestDelete).toHaveBeenCalledWith(ownPost);
  });

  it('친구 글 삭제 확인창에서 오류를 알리고 재시도할 수 있다', async () => {
    const ownPost = {
      ...createFriendPost('own-post', '2026-08-13', '내가 쓴 글'),
      authorOwned: true,
    };
    const confirmDelete = jest.fn();
    const cancelDelete = jest.fn();
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendGroupFeed.mockReturnValue({
      posts: [ownPost],
      status: 'ready',
      error: null,
      refresh: jest.fn(),
      refreshByPull: jest.fn(),
      isRefreshing: false,
      deletingPost: ownPost,
      deleteError: '서버 오류로 삭제하지 못했어요.',
      isDeleting: false,
      requestDelete: jest.fn(),
      cancelDelete,
      confirmDelete,
      reactionError: null,
      reactionPendingPostId: null,
      selectReaction: jest.fn(),
      updateCommentCount: jest.fn(),
    });

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    expect(view.getByText('게시글을 삭제할까요?')).toBeOnTheScreen();
    expect(view.getByText('서버 오류로 삭제하지 못했어요.')).toBeOnTheScreen();
    await fireEvent.press(view.getByLabelText('친구 게시글 삭제 확인'));
    expect(confirmDelete).toHaveBeenCalledTimes(1);
    await fireEvent.press(view.getByLabelText('친구 게시글 삭제 취소'));
    expect(cancelDelete).toHaveBeenCalledTimes(1);
  });

  it('질문 답변 탭에는 현재 그룹에서 나를 수신자로 선택한 질문 건수만 표시한다', async () => {
    const questions: Question[] = [
      {
        id: 'question-for-me',
        groupId: 'group_1',
        asker: {id: 'user_other', nickname: '친구'},
        content: '나에게 온 질문',
        createdAt: '2026-08-13T10:00:00+09:00',
        recipientIds: ['user_me', 'user_friend'],
        recipientNames: ['나', '친구'],
        answerCount: 0,
      },
      {
        id: 'question-for-friend',
        groupId: 'group_1',
        asker: {id: 'user_other', nickname: '친구'},
        content: '친구에게 온 질문',
        createdAt: '2026-08-13T11:00:00+09:00',
        recipientIds: ['user_friend'],
        answerCount: 0,
      },
      {
        id: 'question-other-group',
        groupId: 'group_2',
        asker: {id: 'user_other', nickname: '친구'},
        content: '다른 그룹 질문',
        createdAt: '2026-08-13T12:00:00+09:00',
        recipientIds: ['user_me'],
        answerCount: 0,
      },
    ];
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      questions,
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendQuestions.mockReturnValue({
      questions,
      status: 'ready',
      error: null,
      isCreating: false,
      refresh: jest.fn(),
      create: jest.fn(),
    });

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    expect(view.getByTestId('question-count-badge')).toHaveTextContent('1');
    await fireEvent.press(view.getByText('질문 답변'));
    expect(view.getByText('나에게 온 질문')).toBeOnTheScreen();
    expect(view.getByText('친구에게 온 질문')).toBeOnTheScreen();
    const recipients = within(view.getByTestId('question-recipients-question-for-me'));
    expect(recipients.getByText('받는 사람:')).toBeOnTheScreen();
    expect(recipients.getByText('나')).toBeOnTheScreen();
    expect(recipients.getByText('친구')).toBeOnTheScreen();
    expect(view.queryByText('다른 그룹 질문')).toBeNull();
  });

  it('질문 대상에는 현재 그룹의 다른 멤버 이름만 표시하고 선택할 수 있다', async () => {
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {
        id: 'group_1',
        name: '친구 그룹',
        members: [
          {id: 'user_me', nickname: '나'},
          {id: 'user_1', nickname: '하늘'},
          {id: 'user_2', nickname: '바다'},
        ],
      },
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('질문하기'));

    expect(view.getByText('하늘')).toBeOnTheScreen();
    expect(view.getByText('바다')).toBeOnTheScreen();
    expect(view.queryByText('나')).toBeNull();
    expect(view.queryByText('도윤')).toBeNull();
    expect(view.getByText('질문 보내기')).toBeDisabled();

    await fireEvent.changeText(view.getByPlaceholderText('친구들과 나누고 싶은 사소한 질문이나 생각거리를 적어보세요...'), '오늘 어땠어?');
    await fireEvent.press(view.getByText('하늘'));
    expect(view.getByText('질문 보내기')).not.toBeDisabled();
  });

  it('질문 받을 친구를 모두 선택하고 한 번에 해제할 수 있다', async () => {
    const create = jest.fn().mockResolvedValue(undefined);
    mockedUseFriendQuestions.mockReturnValue({
      questions: [], status: 'ready', error: null, isCreating: false,
      refresh: jest.fn(), create,
    });
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: [
        {id: 'user_me', nickname: '나'},
        {id: 'user_1', nickname: '하늘'},
        {id: 'user_2', nickname: '바다'},
      ]},
      representativeEmotions: {},
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('질문하기'));
    await fireEvent.changeText(view.getByPlaceholderText('친구들과 나누고 싶은 사소한 질문이나 생각거리를 적어보세요...'), '오늘 어땠어?');
    await fireEvent.press(view.getByLabelText('모두 선택'));
    expect(view.getByLabelText('하늘 선택')).toHaveProp('accessibilityState', {selected: true});
    expect(view.getByLabelText('바다 선택')).toHaveProp('accessibilityState', {selected: true});
    expect(view.queryByLabelText('나 선택')).toBeNull();
    await fireEvent.press(view.getByLabelText('모두 선택 해제'));
    expect(view.getByText('질문 보내기')).toBeDisabled();
    await fireEvent.press(view.getByLabelText('모두 선택'));
    await fireEvent.press(view.getByText('질문 보내기'));
    expect(create).toHaveBeenCalledWith('오늘 어땠어?', ['user_1', 'user_2']);
  });

  it('질문 작성 중 그룹이 바뀌면 이전 그룹의 대상 선택을 지운다', async () => {
    const appState = {
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {
        id: 'group_1',
        name: '첫 번째 그룹',
        members: [{id: 'user_1', nickname: '하늘'}],
      },
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>;
    mockedUseApp.mockReturnValue(appState);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('질문하기'));
    await fireEvent.changeText(view.getByPlaceholderText('친구들과 나누고 싶은 사소한 질문이나 생각거리를 적어보세요...'), '오늘 어땠어?');
    await fireEvent.press(view.getByText('하늘'));
    expect(view.getByText('질문 보내기')).not.toBeDisabled();

    mockedUseApp.mockReturnValue({
      ...appState,
      selectedGroup: {
        id: 'group_2',
        name: '두 번째 그룹',
        inviteCode: 'EXAMPLE',
        members: [{id: 'user_2', nickname: '바다'}],
      },
    });
    await act(async () => {
      view.rerender(<FeedView onCalendarOpenChange={jest.fn()} />);
    });

    expect(view.queryByText('하늘')).toBeNull();
    expect(view.getByText('바다')).toBeOnTheScreen();
    expect(view.getByText('질문 보내기')).toBeDisabled();
  });

  it('질문 전송에 성공하면 질문 답변 탭으로 이동한다', async () => {
    const create = jest.fn().mockResolvedValue(undefined);
    mockedUseFriendQuestions.mockReturnValue({
      questions: [], status: 'ready', error: null, isCreating: false,
      refresh: jest.fn(), create,
    });
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: [
        {id: 'user_me', nickname: '나'}, {id: 'user_1', nickname: '하늘'},
      ]},
      representativeEmotions: {},
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('질문하기'));
    await fireEvent.changeText(view.getByPlaceholderText('친구들과 나누고 싶은 사소한 질문이나 생각거리를 적어보세요...'), '오늘 어땠어?');
    await fireEvent.press(view.getByText('하늘'));
    await fireEvent.press(view.getByText('질문 보내기'));
    expect(create).toHaveBeenCalledWith('오늘 어땠어?', ['user_1']);
    expect(create).toHaveBeenCalledTimes(1);
    expect(view.queryByText('❓ 친구들에게 질문 던지기')).toBeNull();
    expect(view.getByText('아직 등록된 질문이 없어요')).toBeOnTheScreen();
  });

  it('질문 전송 실패 시 입력을 유지하고 다시 보낼 수 있다', async () => {
    const create = jest.fn().mockRejectedValueOnce(new Error('연결에 실패했어요.')).mockResolvedValueOnce(undefined);
    mockedUseFriendQuestions.mockReturnValue({
      questions: [], status: 'ready', error: null, isCreating: false,
      refresh: jest.fn(), create,
    });
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: [{id: 'user_1', nickname: '하늘'}]},
      representativeEmotions: {},
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('질문하기'));
    await fireEvent.changeText(view.getByPlaceholderText('친구들과 나누고 싶은 사소한 질문이나 생각거리를 적어보세요...'), '다시 보낼 질문');
    await fireEvent.press(view.getByText('하늘'));
    await fireEvent.press(view.getByText('질문 보내기'));
    expect(await view.findByText('연결에 실패했어요.')).toBeOnTheScreen();
    expect(view.getByDisplayValue('다시 보낼 질문')).toBeOnTheScreen();

    await fireEvent.press(view.getByText('질문 보내기'));
    await waitFor(() => expect(create).toHaveBeenCalledTimes(2));
    expect(view.queryByText('❓ 친구들에게 질문 던지기')).toBeNull();
  });

  it('질문 목록 조회 실패를 알리고 재시도할 수 있다', async () => {
    const refresh = jest.fn();
    mockedUseFriendQuestions.mockReturnValue({
      questions: [], status: 'error', error: '질문을 불러오지 못했어요.', isCreating: false,
      refresh, create: jest.fn(),
    });
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      representativeEmotions: {},
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);
    await fireEvent.press(view.getByText('질문 답변'));

    expect(view.getByText('질문을 불러오지 못했어요.')).toBeOnTheScreen();
    await fireEvent.press(view.getByText('다시 시도'));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('나를 수신자로 선택한 질문이 없으면 질문 건수 배지를 표시하지 않는다', async () => {
    const questions: Question[] = [{
      id: 'question-for-friend',
      groupId: 'group_1',
      asker: {id: 'user_other', nickname: '친구'},
      content: '친구에게 온 질문',
      createdAt: '2026-08-13T11:00:00+09:00',
      recipientIds: ['user_friend'],
      answerCount: 0,
    }];
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '친구 그룹', members: []},
      questions,
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    mockedUseFriendQuestions.mockReturnValue({
      questions,
      status: 'ready',
      error: null,
      isCreating: false,
      refresh: jest.fn(),
      create: jest.fn(),
    });

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    expect(view.queryByTestId('question-count-badge')).toBeNull();
  });

  it('친구 피드 달력은 현재 조회 기간의 종료일이 속한 달을 연다', async () => {
    jest.setSystemTime(new Date('2026-09-04T12:00:00'));
    mockedUseApp.mockReturnValue({
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '모아 메이트 🍃', members: []},
      posts: [],
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);
    const view = await render(
      <FeedView calendarOpen onCalendarOpenChange={jest.fn()} />,
    );

    await waitFor(() =>
      expect(view.getByText('9월')).toBeOnTheScreen(),
    );
    expect(
      view.getByLabelText('9월 4일').props.accessibilityState,
    ).toMatchObject({selected: true});
  });

  it('참여 중인 그룹이 없으면 그룹 생성 또는 가입을 안내한다', async () => {
    mockedUseApp.mockReturnValue({
      currentTheme: 'friends',
      selectedGroup: null,
      posts: [],
      questions: [],
      representativeEmotions: {},
      toggleRepresentativeEmotion: jest.fn(),
      clearRepresentativeEmotion: jest.fn(),
      syncRepresentativeEmotions: jest.fn(),
      toggleReaction: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<FeedView onCalendarOpenChange={jest.fn()} />);

    expect(
      view.getByText(
        '참여 중인 그룹이 없어요. 그룹 탭에서 새로운 그룹을 만들거나 초대코드를 입력해보세요.',
      ),
    ).toBeOnTheScreen();
    expect(view.queryByText('질문하기')).toBeNull();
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

function createFriendPost(
  id: string,
  createdAt: string,
  content: string,
  groupId = 'group_1',
) {
  return {
    id,
    author: {id: 'friend', nickname: '친구'},
    emotion: 'joy' as const,
    content,
    tags: [],
    createdAt: `${createdAt}T12:00:00+09:00`,
    type: 'friend_post' as const,
    groupId,
    reactions: {like: [], support: [], hug: []},
  };
}
