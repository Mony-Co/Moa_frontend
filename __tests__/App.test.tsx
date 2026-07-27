import React from 'react';
import {fireEvent, render} from '@testing-library/react-native';
import App from '../App';

describe('App', () => {
  it('로그인 첫 화면을 보여준다', async () => {
    const {getByLabelText, getByText} = await render(<App />);

    expect(getByText('카카오로 시작하기')).toBeOnTheScreen();
    expect(getByLabelText('모아 로고')).toBeOnTheScreen();
  });

  it('개발 로그인 후 개인 테마 피드로 진입한다', async () => {
    const view = await render(<App />);

    await fireEvent.press(view.getByText('카카오로 시작하기'));
    expect(
      await view.findByText('시작할 테마를 선택하세요'),
    ).toBeOnTheScreen();

    await fireEvent.press(view.getByText('개인 테마'));
    expect(
      await view.findByText('오늘의 마음을 조용히 모아보세요.'),
    ).toBeOnTheScreen();
  });
});
