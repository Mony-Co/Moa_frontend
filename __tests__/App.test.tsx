import React from 'react';
import {fireEvent, render, waitFor} from '@testing-library/react-native';
import App from '../App';
import {fetchPersonalFeed} from '../src/services/personalFeed';
import {
  createFriendGroup,
  fetchFriendGroups,
} from '../src/features/groups/api/groupApi';
import {fetchFriendGroupFeed} from '../src/features/friend-feed/api/friendFeedApi';

jest.mock('../src/services/personalFeed', () => ({
  fetchPersonalFeed: jest.fn(),
}));

jest.mock('../src/features/groups/api/groupApi', () => ({
  createFriendGroup: jest.fn(),
  fetchFriendGroups: jest.fn(),
}));

jest.mock('../src/features/friend-feed/api/friendFeedApi', () => ({
  fetchFriendGroupFeed: jest.fn(),
}));

const mockedFetchPersonalFeed = jest.mocked(fetchPersonalFeed);
const mockedCreateFriendGroup = jest.mocked(createFriendGroup);
const mockedFetchFriendGroups = jest.mocked(fetchFriendGroups);
const mockedFetchFriendGroupFeed = jest.mocked(fetchFriendGroupFeed);

describe('App', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-08-13T12:00:00'));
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

  it('카카오 로그인 뒤 닉네임과 초기 테마를 순서대로 설정한다', async () => {
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    expect(await view.findByText('닉네임 설정')).toBeOnTheScreen();
    expect(view.getByLabelText('닉네임')).toHaveDisplayValue('은정');

    await fireEvent.press(view.getByText('시작하기'));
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

  it('친구 테마에서 공유 피드와 질문 답변 구성을 제공한다', async () => {
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('시작하기'));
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
      await view.findByText('❓ 친구들에게 질문 던지기'),
    ).toBeOnTheScreen();
  });

  it('소속 그룹이 없으면 안내 카드와 그룹 만들기 동선을 보여준다', async () => {
    mockedFetchFriendGroups.mockResolvedValue([]);

    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('시작하기'));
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

  it('그룹 생성 요청이 성공하면 서버가 만든 그룹을 선택한다', async () => {
    mockedFetchFriendGroups.mockResolvedValue([]);

    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('시작하기'));
    await fireEvent.press(view.getByText('친구 테마'));
    await view.findByText('소속된 그룹이 전혀 없습니다');

    await fireEvent.press(view.getByLabelText('새 그룹 만들기'));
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

  it('통계에서 최근 7일 흐름과 이동 가능한 월간 달력을 보여준다', async () => {
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    await fireEvent.press(view.getByText('시작하기'));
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
    await fireEvent.press(view.getByText('시작하기'));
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
