import React from 'react';
import {fireEvent, render} from '@testing-library/react-native';
import App from '../App';

describe('App', () => {
  it('피그마 설계와 같은 로그인 화면을 보여준다', async () => {
    const {getByLabelText, getByText} = await render(<App />);

    expect(getByText('카카오 로그인')).toBeOnTheScreen();
    expect(
      getByText('“일상의 조각들을 모아 하루를 완성한다”'),
    ).toBeOnTheScreen();
    expect(getByLabelText('모아 로고')).toBeOnTheScreen();
  });

  it('카카오 로그인 뒤 닉네임과 초기 테마를 순서대로 설정한다', async () => {
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오 로그인'));
    expect(await view.findByText('닉네임 설정')).toBeOnTheScreen();
    expect(view.getByLabelText('닉네임')).toHaveDisplayValue('은정');

    await fireEvent.press(view.getByText('시작하기'));
    expect(
      await view.findByText('시작할 테마를 선택하세요'),
    ).toBeOnTheScreen();

    await fireEvent.press(view.getByText('개인 테마'));
    expect(await view.findByText('개인 피드')).toBeOnTheScreen();
    expect(view.getByText('7월 20일 - 7월 31일')).toBeOnTheScreen();
    expect(view.getByRole('tab', {name: '통계'})).toBeOnTheScreen();

    await fireEvent.press(view.getByLabelText('달력 보기'));
    expect(view.getByText('조회 기간 선택')).toBeOnTheScreen();
    expect(view.getByText('오늘')).toBeOnTheScreen();
    expect(view.getByText('최근 7일')).toBeOnTheScreen();
    expect(view.getByText('이번 달')).toBeOnTheScreen();

    expect(
      view.getByLabelText('7월 20일').props.accessibilityState,
    ).toMatchObject({
      selected: true,
    });
    expect(
      view.getByLabelText('7월 31일').props.accessibilityState,
    ).toMatchObject({
      selected: true,
    });

    await fireEvent.press(view.getByLabelText('7월 26일'));
    await fireEvent.press(view.getByLabelText('7월 27일'));
    await fireEvent.press(view.getByText('적용하기'));
    expect(view.getByText('7월 26일 - 7월 27일')).toBeOnTheScreen();

    await fireEvent.press(view.getByLabelText('달력 보기'));
    await fireEvent.press(view.getByLabelText('7월 27일'));
    await fireEvent.press(view.getByText('적용하기'));
    expect(view.getByText('7월 27일')).toBeOnTheScreen();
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
    await fireEvent.press(view.getByText('친구 피드 모드'));

    expect(await view.findByText('공유 피드')).toBeOnTheScreen();
    expect(view.getByText('질문 답변')).toBeOnTheScreen();
    expect(
      view.getByText('친구들의 오늘 마음이 궁금한가요? 🤔'),
    ).toBeOnTheScreen();

    await fireEvent.press(view.getByText('질문하기'));
    expect(
      await view.findByText('❓ 친구들에게 질문 던지기'),
    ).toBeOnTheScreen();
  });
});
