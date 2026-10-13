import React from 'react';
import {act, fireEvent, render, waitFor} from '@testing-library/react-native';
import App from '../App';
import {fetchPersonalFeed} from '../src/services/personalFeed';
import {
  createFriendGroup,
  fetchFriendGroups,
  joinFriendGroup,
  leaveFriendGroup,
} from '../src/features/groups/api/groupApi';
import {fetchFriendGroupFeed} from '../src/features/friend-feed/api/friendFeedApi';
import {getKakaoAccessToken} from '../src/features/auth/api/kakaoSdk';
import {exchangeKakaoToken} from '../src/features/auth/api/authApi';
import {getSession, saveSession} from '../src/features/auth/api/sessionStore';
import {Group} from '../src/types';
import {ApiError} from '../src/services/apiClient';

jest.mock('../src/features/auth/api/kakaoSdk', () => ({
  getKakaoAccessToken: jest.fn(),
  logoutKakao: jest.fn(),
}));
jest.mock('../src/features/auth/api/authApi', () => ({
  exchangeKakaoToken: jest.fn(),
  fetchCurrentUser: jest.fn(),
}));
jest.mock('../src/features/auth/api/sessionStore', () => ({
  getSession: jest.fn(),
  saveSession: jest.fn(),
  clearSession: jest.fn(),
}));

jest.mock('../src/services/personalFeed', () => ({
  fetchPersonalFeed: jest.fn(),
}));

jest.mock('../src/features/groups/api/groupApi', () => ({
  createFriendGroup: jest.fn(),
  fetchFriendGroups: jest.fn(),
  joinFriendGroup: jest.fn(),
  leaveFriendGroup: jest.fn(),
}));

jest.mock('../src/features/friend-feed/api/friendFeedApi', () => ({
  fetchFriendGroupFeed: jest.fn(),
}));

const mockedFetchPersonalFeed = jest.mocked(fetchPersonalFeed);
const mockedCreateFriendGroup = jest.mocked(createFriendGroup);
const mockedFetchFriendGroups = jest.mocked(fetchFriendGroups);
const mockedJoinFriendGroup = jest.mocked(joinFriendGroup);
const mockedLeaveFriendGroup = jest.mocked(leaveFriendGroup);
const mockedFetchFriendGroupFeed = jest.mocked(fetchFriendGroupFeed);
const mockedGetKakaoAccessToken = jest.mocked(getKakaoAccessToken);
const mockedExchangeKakaoToken = jest.mocked(exchangeKakaoToken);
const mockedGetSession = jest.mocked(getSession);
const mockedSaveSession = jest.mocked(saveSession);

describe('App', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-08-13T12:00:00'));
    mockedGetSession.mockResolvedValue(null);
    mockedGetKakaoAccessToken.mockResolvedValue('test-kakao-token');
    mockedSaveSession.mockResolvedValue();
    mockedExchangeKakaoToken.mockResolvedValue({
      accessToken: 'test-moa-token',
      tokenType: 'Bearer',
      expiresAt: '2030-01-01T00:00:00Z',
      newUser: true,
      user: {id: 1, nickname: '은정', profileImageUrl: null},
    });
    mockedFetchPersonalFeed.mockResolvedValue([]);
    mockedFetchFriendGroups.mockResolvedValue([
      {
        id: 'group_1',
        name: '모아 메이트 🍃',
        inviteCode: 'MOA104',
        members: [{id: 'user_me', nickname: '은정'}],
      },
    ]);
    mockedFetchFriendGroupFeed.mockResolvedValue([]);
    mockedCreateFriendGroup.mockResolvedValue({
      id: 'group_created',
      name: '새 친구 그룹',
      inviteCode: 'MOA7K2P',
      members: [{id: 'user_me', nickname: '은정'}],
    });
    mockedJoinFriendGroup.mockResolvedValue({
      id: 'group_joined',
      name: '함께하는 친구들',
      inviteCode: 'MOAJOIN1',
      members: [{id: 'user_me', nickname: '은정'}],
    });
    mockedLeaveFriendGroup.mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('피그마 설계와 같은 로그인 화면을 보여준다', async () => {
    const {getByLabelText, getByText} = await render(<App />);

    expect(getByText('카카오 로그인')).toBeOnTheScreen();
    expect(getByText('“일상의 조각들을 모아')).toBeOnTheScreen();
    expect(getByText('하루를 완성한다”')).toBeOnTheScreen();
    expect(getByLabelText('모아 로고')).toBeOnTheScreen();
  });

  it('카카오 로그인 후 서버 사용자로 초기 테마를 선택한다', async () => {
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    expect(mockedGetKakaoAccessToken).toHaveBeenCalledTimes(1);
    expect(mockedExchangeKakaoToken).toHaveBeenCalledWith('test-kakao-token');
    expect(mockedSaveSession).toHaveBeenCalledWith({accessToken: 'test-moa-token', expiresAt: '2030-01-01T00:00:00Z'});
    expect(await view.findByText('시작할 테마를 선택하세요')).toBeOnTheScreen();

    await fireEvent.press(view.getByText('개인 테마'));
    expect(await view.findByText('개인 피드')).toBeOnTheScreen();
    await waitFor(() =>
      expect(mockedFetchPersonalFeed).toHaveBeenCalledWith(
        '2026-08-07',
        '2026-08-13',
      ),
    );
    expect(
      await view.findByText('해당 날짜에 작성된 감정 조각이 없어요'),
    ).toBeOnTheScreen();
    expect(view.getByRole('tab', {name: '통계'})).toBeOnTheScreen();

    await fireEvent.press(view.getByLabelText('달력 보기'));
    expect(view.getByText('조회 기간 선택')).toBeOnTheScreen();
    expect(view.getByText('오늘')).toBeOnTheScreen();
    expect(view.getByText('최근 7일')).toBeOnTheScreen();
    expect(view.getByText('이번 달')).toBeOnTheScreen();

    expect(
      view.getByLabelText('8월 7일').props.accessibilityState,
    ).toMatchObject({
      selected: true,
    });
    expect(
      view.getByLabelText('8월 13일').props.accessibilityState,
    ).toMatchObject({
      selected: true,
    });
    expect(view.getByTestId('date-range-track-2026-08-07')).toHaveStyle({
      left: '50%',
      borderTopLeftRadius: 12,
    });
    expect(view.getByTestId('date-range-track-2026-08-08')).toHaveStyle({
      right: 0,
      borderTopRightRadius: 12,
    });
    expect(view.getByTestId('date-range-track-2026-08-09')).toHaveStyle({
      left: 0,
      borderTopLeftRadius: 12,
    });
    expect(view.getByTestId('date-range-track-2026-08-13')).toHaveStyle({
      right: '50%',
      borderTopRightRadius: 12,
    });

    await fireEvent.press(view.getByLabelText('8월 26일'));
    await fireEvent.press(view.getByLabelText('8월 27일'));
    await fireEvent.press(view.getByText('적용하기'));
    await waitFor(() =>
      expect(mockedFetchPersonalFeed).toHaveBeenLastCalledWith(
        '2026-08-26',
        '2026-08-27',
      ),
    );

    await fireEvent.press(view.getByLabelText('달력 보기'));
    await fireEvent.press(view.getByLabelText('8월 27일'));
    await fireEvent.press(view.getByText('적용하기'));
    await waitFor(() =>
      expect(mockedFetchPersonalFeed).toHaveBeenLastCalledWith(
        '2026-08-27',
        '2026-08-27',
      ),
    );
    expect(
      view.queryByText(
        '창문 틈으로 불어오는 바람을 느끼며 가볍게 명상했다. 온전히 나에게 집중했던 평온한 순간.',
      ),
    ).toBeNull();
  });

  it('메뉴에 로그인한 사용자의 닉네임을 표시한다', async () => {
    mockedExchangeKakaoToken.mockResolvedValueOnce({
      accessToken: 'test-moa-token',
      tokenType: 'Bearer',
      expiresAt: '2030-01-01T00:00:00Z',
      newUser: true,
      user: {id: 2, nickname: '실제 사용자', profileImageUrl: null},
    });
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(await view.findByText('개인 테마'));
    await fireEvent.press(view.getByLabelText('메뉴 열기'));

    expect(view.getByText('실제 사용자')).toBeOnTheScreen();
    expect(view.queryByLabelText('프로필 수정')).toBeNull();
  });

  it('친구 테마에서 공유 피드와 질문 답변 구성을 제공한다', async () => {
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));

    expect(await view.findByText('모아 메이트 🍃')).toBeOnTheScreen();
    expect(view.queryByLabelText('친구 그룹 선택')).toBeNull();
    expect(await view.findByText('공유 피드')).toBeOnTheScreen();
    expect(view.getByText('질문 답변')).toBeOnTheScreen();
    expect(
      view.getByText('친구들의 오늘 마음이 궁금한가요? 🤔'),
    ).toBeOnTheScreen();

    await fireEvent.press(view.getByLabelText('달력 보기'));
    expect(await view.findByText('조회 기간 선택')).toBeOnTheScreen();
    await fireEvent.press(view.getByLabelText('조회 기간 선택 닫기'));

    await fireEvent.press(view.getByText('질문하기'));
    expect(
      view.getByText('❓ 친구들에게 질문 던지기'),
    ).toBeOnTheScreen();
  });

  it('소속 그룹이 여러 개면 그룹을 선택할 때까지 그룹 관리 탭을 보여준다', async () => {
    mockedFetchFriendGroups.mockResolvedValue([
      {
        id: 'group_1',
        name: '첫 번째 그룹',
        inviteCode: 'MOAFIRST',
        members: [{id: 'user_me', nickname: '은정'}],
      },
      {
        id: 'group_2',
        name: '두 번째 그룹',
        inviteCode: 'MOASECOND',
        members: [{id: 'user_me', nickname: '은정'}],
      },
    ]);

    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));

    expect(await view.findByText('내가 소속된 그룹 (2)')).toBeOnTheScreen();
    expect(view.queryByText('공유 피드')).toBeNull();

    await fireEvent.press(view.getByText('두 번째 그룹'));

    expect(await view.findByText('공유 피드')).toBeOnTheScreen();
    await waitFor(() =>
      expect(mockedFetchFriendGroupFeed).toHaveBeenCalledWith('group_2'),
    );
  });

  it('소속 그룹이 없으면 안내 카드와 그룹 만들기 동선을 보여준다', async () => {
    mockedFetchFriendGroups.mockResolvedValue([]);

    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));

    expect(
      await view.findByText('소속된 그룹이 전혀 없습니다'),
    ).toBeOnTheScreen();
    expect(
      view.getByText(
        '새로운 그룹을 생성하거나 초대 코드를 입력해 친구와 연결되어 보세요.',
      ),
    ).toBeOnTheScreen();
    expect(view.getByTestId('empty-group-card')).toBeOnTheScreen();
    expect(view.getByLabelText('새 그룹 만들기')).toBeOnTheScreen();
  });

  it('그룹 관리에서 당겨서 새로고침하고 중복 요청을 막는다', async () => {
    jest.useRealTimers();
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));
    await view.findByText('모아 메이트 🍃');
    await fireEvent.press(view.getByRole('tab', {name: '그룹 관리'}));

    const requestCount = mockedFetchFriendGroups.mock.calls.length;
    let resolveRefresh: (groups: Group[]) => void = () => undefined;
    mockedFetchFriendGroups.mockImplementationOnce(
      () =>
        new Promise<Group[]>(resolve => {
          resolveRefresh = resolve;
        }),
    );
    let refreshPromise: Promise<void> | undefined;
    await act(async () => {
      refreshPromise = view.getByTestId('group-management-scroll').props
        .refreshControl.props.onRefresh();
      await Promise.resolve();
    });

    expect(
      view.getByTestId('group-management-scroll').props.refreshControl.props
        .refreshing,
    ).toBe(true);
    expect(
      view.getByLabelText('그룹 목록 새로고침').props.accessibilityState,
    ).toMatchObject({disabled: true});
    expect(view.getAllByText('모아 메이트 🍃').length).toBeGreaterThan(0);

    await act(async () => {
      view.getByTestId('group-management-scroll').props.refreshControl.props.onRefresh();
      resolveRefresh([
        {
          id: 'group_1',
          name: '모아 메이트 🍃',
          inviteCode: 'MOA104',
          members: [
            {id: 'user_me', nickname: '은정'},
            {id: 'user_friend', nickname: '친구'},
          ],
        },
      ]);
      await refreshPromise;
    });

    expect(mockedFetchFriendGroups).toHaveBeenCalledTimes(requestCount + 1);
    expect(view.getByText('2/5명')).toBeOnTheScreen();
    expect(
      view.getByTestId('group-management-scroll').props.refreshControl.props
        .refreshing,
    ).toBe(false);
  });

  it('그룹 목록 새로고침 실패 시 현재 목록을 유지하고 다시 시도할 수 있다', async () => {
    jest.useRealTimers();
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));
    await view.findByText('모아 메이트 🍃');
    await fireEvent.press(view.getByRole('tab', {name: '그룹 관리'}));

    mockedFetchFriendGroups.mockRejectedValueOnce(new Error('네트워크 오류'));
    await fireEvent.press(view.getByLabelText('그룹 목록 새로고침'));

    expect(await view.findByText('네트워크 오류')).toBeOnTheScreen();
    expect(view.getAllByText('모아 메이트 🍃').length).toBeGreaterThan(0);
    await fireEvent.press(view.getByLabelText('그룹 목록 새로고침'));
    await waitFor(() => expect(view.queryByText('네트워크 오류')).toBeNull());
  });

  it('그룹 목록 새로고침에서 권한이 거부되면 기존 그룹을 숨긴다', async () => {
    jest.useRealTimers();
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));
    await view.findByText('모아 메이트 🍃');
    await fireEvent.press(view.getByRole('tab', {name: '그룹 관리'}));

    mockedFetchFriendGroups.mockRejectedValueOnce(
      new ApiError(403, 'FORBIDDEN', '접근할 수 없습니다.'),
    );
    await fireEvent.press(view.getByLabelText('그룹 목록 새로고침'));

    expect(await view.findByText('접근할 수 없습니다.')).toBeOnTheScreen();
    expect(view.queryByText('모아 메이트 🍃')).toBeNull();
  });

  it('그룹 생성 요청이 성공하면 서버가 만든 그룹을 선택한다', async () => {
    mockedFetchFriendGroups.mockResolvedValue([]);

    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));
    await view.findByText('소속된 그룹이 전혀 없습니다');

    await fireEvent.press(view.getByLabelText('새 그룹 만들기'));
    expect(view.getAllByText('새 그룹 만들기')).toHaveLength(2);
    await fireEvent.changeText(
      view.getByPlaceholderText('그룹 이름을 입력하세요'),
      '새 친구 그룹',
    );
    await fireEvent.press(view.getByText('그룹 만들기'));

    await waitFor(() =>
      expect(mockedCreateFriendGroup).toHaveBeenCalledWith('새 친구 그룹'),
    );
    expect(await view.findByText('MOA7K2P')).toBeOnTheScreen();
  });

  it('초대 코드로 가입한 그룹을 서버 응답으로 선택한다', async () => {
    mockedFetchFriendGroups.mockResolvedValue([]);

    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));
    await view.findByText('소속된 그룹이 전혀 없습니다');

    await fireEvent.changeText(view.getByLabelText('초대 코드'), 'moajoin1');
    await fireEvent.press(view.getByLabelText('초대 코드로 그룹 가입'));

    await waitFor(() =>
      expect(mockedJoinFriendGroup).toHaveBeenCalledWith('moajoin1'),
    );
    expect(await view.findByText('함께하는 친구들에 참여했습니다.')).toBeOnTheScreen();
    expect(view.getByText('MOAJOIN1')).toBeOnTheScreen();
  });

  it('초대 코드 가입 실패를 보여주고 다시 시도할 수 있다', async () => {
    mockedFetchFriendGroups.mockResolvedValue([]);
    mockedJoinFriendGroup.mockRejectedValueOnce(
      new Error('그룹 정원이 가득 찼습니다.'),
    );

    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));
    await view.findByText('소속된 그룹이 전혀 없습니다');

    await fireEvent.changeText(view.getByLabelText('초대 코드'), 'MOAFULL1');
    await fireEvent.press(view.getByLabelText('초대 코드로 그룹 가입'));

    expect(await view.findByText('그룹 정원이 가득 찼습니다.')).toBeOnTheScreen();
    expect(view.getByLabelText('초대 코드')).toHaveDisplayValue('MOAFULL1');
  });

  it('그룹 탈퇴를 확인한 뒤 목록과 선택 그룹에서 제거한다', async () => {
    mockedLeaveFriendGroup.mockClear();
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));
    await view.findByText('모아 메이트 🍃');
    await fireEvent.press(view.getByRole('tab', {name: '그룹 관리'}));

    await fireEvent.press(view.getByLabelText('모아 메이트 🍃 나가기'));
    expect(await view.findByText('그룹 탈퇴 확인')).toBeOnTheScreen();
    expect(
      view.getByText(
        '정말로 이 그룹에서 나가시겠어요? 이전에 작성한 글, 감정 공유, 질문 답변은 피드에 그대로 남지만 그룹을 나가면 해당 콘텐츠를 더 이상 볼 수 없게 됩니다.',
      ),
    ).toBeOnTheScreen();

    await fireEvent.press(view.getByLabelText('그룹 탈퇴 취소'));
    expect(view.queryByText('그룹 탈퇴 확인')).toBeNull();

    await fireEvent.press(view.getByLabelText('모아 메이트 🍃 나가기'));
    await fireEvent.press(view.getByLabelText('그룹 탈퇴하기'));

    await waitFor(() =>
      expect(mockedLeaveFriendGroup).toHaveBeenCalledWith('group_1'),
    );
    expect(await view.findByText('소속된 그룹이 전혀 없습니다')).toBeOnTheScreen();
  });

  it('그룹 탈퇴 실패를 보여주고 다시 시도할 수 있다', async () => {
    mockedLeaveFriendGroup.mockClear();
    mockedLeaveFriendGroup.mockRejectedValueOnce(
      new Error('그룹을 나갈 수 없습니다.'),
    );
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('친구 테마'));
    await view.findByText('모아 메이트 🍃');
    await fireEvent.press(view.getByRole('tab', {name: '그룹 관리'}));
    await fireEvent.press(view.getByLabelText('모아 메이트 🍃 나가기'));
    await fireEvent.press(view.getByLabelText('그룹 탈퇴하기'));

    expect(await view.findByText('그룹을 나갈 수 없습니다.')).toBeOnTheScreen();
    await fireEvent.press(view.getByLabelText('그룹 탈퇴하기'));

    await waitFor(() =>
      expect(mockedLeaveFriendGroup).toHaveBeenCalledTimes(2),
    );
    expect(await view.findByText('소속된 그룹이 전혀 없습니다')).toBeOnTheScreen();
  });

  it('통계에서 최근 7일 흐름과 이동 가능한 월간 달력을 보여준다', async () => {
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('개인 테마'));
    await waitFor(() =>
      expect(mockedFetchPersonalFeed).toHaveBeenCalledWith(
        '2026-08-07',
        '2026-08-13',
      ),
    );
    await fireEvent.press(view.getByRole('tab', {name: '통계'}));

    expect(view.queryByLabelText('달력 보기')).toBeNull();
    expect(view.getByText('이번 주 감정 흐름')).toBeOnTheScreen();
    expect(view.getByText('8월 7일 - 8월 13일')).toBeOnTheScreen();
    expect(view.getByTestId('stats-calendar-month')).toHaveTextContent(
      '2026년 8월',
    );

    await fireEvent.press(view.getByLabelText('이전 달 보기'));
    expect(view.getByTestId('stats-calendar-month')).toHaveTextContent(
      '2026년 7월',
    );
    await fireEvent.press(view.getByLabelText('다음 달 보기'));
    expect(view.getByTestId('stats-calendar-month')).toHaveTextContent(
      '2026년 8월',
    );
  });

  it('개인 테마의 피드 탭에서만 상단 달력 버튼을 보여준다', async () => {
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('개인 테마'));

    expect(await view.findByLabelText('달력 보기')).toBeOnTheScreen();

    await fireEvent.press(view.getByRole('tab', {name: '기록 작성'}));
    expect(view.queryByLabelText('달력 보기')).toBeNull();

    await fireEvent.press(view.getByRole('tab', {name: '통계'}));
    expect(view.queryByLabelText('달력 보기')).toBeNull();

    await fireEvent.press(view.getByRole('tab', {name: '피드'}));
    expect(view.getByLabelText('달력 보기')).toBeOnTheScreen();
  });
});
