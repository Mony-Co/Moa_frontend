import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { WriteView } from '../src/screens/WriteView';
import { updatePersonalPost } from '../src/services/personalFeed';
import { useApp } from '../src/state/AppContext';

jest.mock('../src/services/personalFeed', () => ({
  updatePersonalPost: jest.fn(),
}));

jest.mock('../src/state/AppContext', () => ({
  useApp: jest.fn(),
}));

const mockedUpdatePersonalPost = jest.mocked(updatePersonalPost);
const mockedUseApp = jest.mocked(useApp);

describe('WriteView', () => {
  it('개인 기록을 작성 탭에서 감정과 태그를 포함해 수정한다', async () => {
    const clearPersonalPostEdit = jest.fn();
    const setActiveTab = jest.fn();
    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      addPost: jest.fn(),
      clearPersonalPostEdit,
      setActiveTab,
      editingPersonalPost: {
        id: 'personal-1',
        author: { id: 'user-1', nickname: '은정' },
        emotion: 'joy',
        content: '기존 기록',
        tags: ['기존태그'],
        createdAt: '2026-08-24T09:00:00Z',
        recordDate: '2026-08-24',
        type: 'personal',
        reactions: { like: [], support: [], hug: [] },
      },
    } as unknown as ReturnType<typeof useApp>);
    mockedUpdatePersonalPost.mockResolvedValue(undefined);

    const view = await render(<WriteView />);

    expect(view.getByText('✍ 기록 수정하기')).toBeOnTheScreen();
    expect(view.getByDisplayValue('기존 기록')).toBeOnTheScreen();
    expect(view.getByText('#기존태그')).toBeOnTheScreen();

    await fireEvent.press(view.getByLabelText('sadness 감정 이미지'));
    await fireEvent.changeText(
      view.getByPlaceholderText('태그 입력 후 Enter 또는 스페이스바'),
      '새태그',
    );
    await fireEvent.press(view.getByLabelText('태그 추가'));
    await fireEvent.press(view.getByText('기록 수정하기'));

    await waitFor(() =>
      expect(mockedUpdatePersonalPost).toHaveBeenCalledWith('personal-1', {
        emotion: 'sadness',
        content: '기존 기록',
        tags: ['기존태그', '새태그'],
        photoUrl: undefined,
      }),
    );
    expect(clearPersonalPostEdit).toHaveBeenCalledTimes(1);
    expect(setActiveTab).toHaveBeenCalledWith('feed');
  });
});
