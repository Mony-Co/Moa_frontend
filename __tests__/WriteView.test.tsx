import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { WriteView } from '../src/screens/WriteView';
import {
  fetchRecommendedPersonalTags,
  updatePersonalPost,
  uploadPersonalPostPhoto,
} from '../src/services/personalFeed';
import { useApp } from '../src/state/AppContext';

jest.mock('../src/services/personalFeed', () => ({
  fetchRecommendedPersonalTags: jest.fn(),
  updatePersonalPost: jest.fn(),
  uploadPersonalPostPhoto: jest.fn(),
}));

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(),
}));

jest.mock('../src/state/AppContext', () => ({
  useApp: jest.fn(),
}));

const mockedFetchRecommendedPersonalTags = jest.mocked(
  fetchRecommendedPersonalTags,
);
const mockedUpdatePersonalPost = jest.mocked(updatePersonalPost);
const mockedUploadPersonalPostPhoto = jest.mocked(uploadPersonalPostPhoto);
const mockedLaunchImageLibrary = jest.mocked(launchImageLibrary);
const mockedUseApp = jest.mocked(useApp);

describe('WriteView', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetchRecommendedPersonalTags.mockResolvedValue([]);
  });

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
    mockedFetchRecommendedPersonalTags.mockResolvedValue([
      '기존태그',
      '추천태그',
    ]);

    const view = await render(<WriteView />);

    expect(view.getByText('✍ 기록 수정하기')).toBeOnTheScreen();
    expect(view.getByDisplayValue('기존 기록')).toBeOnTheScreen();
    expect(view.getAllByText('#기존태그').at(0)).toBeOnTheScreen();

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
      }),
    );
    expect(clearPersonalPostEdit).toHaveBeenCalledTimes(1);
    expect(setActiveTab).toHaveBeenCalledWith('feed');
  });

  it('개인 기록 작성 화면에 사용 빈도 기반 추천 태그를 표시한다', async () => {
    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      addPost: jest.fn(),
      clearPersonalPostEdit: jest.fn(),
      setActiveTab: jest.fn(),
      editingPersonalPost: null,
    } as unknown as ReturnType<typeof useApp>);
    mockedFetchRecommendedPersonalTags.mockResolvedValue(['산책', '일상']);

    const view = await render(<WriteView />);

    await waitFor(() => expect(view.getByText('#산책')).toBeOnTheScreen());
    expect(view.getByText('#일상')).toBeOnTheScreen();
  });

  it('추천 태그를 불러오지 못해도 중립적인 빈 상태를 표시한다', async () => {
    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      addPost: jest.fn(),
      clearPersonalPostEdit: jest.fn(),
      setActiveTab: jest.fn(),
      editingPersonalPost: null,
    } as unknown as ReturnType<typeof useApp>);
    mockedFetchRecommendedPersonalTags.mockRejectedValue(new Error('Network'));

    const view = await render(<WriteView />);

    await waitFor(() =>
      expect(
        view.getByText('추천 태그가 없어요.'),
      ).toBeOnTheScreen(),
    );
    expect(view.queryByText('추천 태그를 불러오지 못했어요.')).toBeNull();
  });

  it('선택한 사진을 기록 저장 뒤 업로드한다', async () => {
    const clearPersonalPostEdit = jest.fn();
    const setActiveTab = jest.fn();
    mockedUseApp.mockReturnValue({
      currentTheme: 'personal',
      selectedGroup: null,
      addPost: jest.fn(),
      clearPersonalPostEdit,
      setActiveTab,
      editingPersonalPost: {
        id: 'personal-2',
        author: { id: 'user-1', nickname: '은정' },
        emotion: 'joy',
        content: '사진 기록',
        tags: [],
        createdAt: '2026-08-24T09:00:00Z',
        recordDate: '2026-08-24',
        type: 'personal',
        reactions: { like: [], support: [], hug: [] },
      },
    } as unknown as ReturnType<typeof useApp>);
    mockedUpdatePersonalPost.mockResolvedValue(undefined);
    mockedUploadPersonalPostPhoto.mockResolvedValue(
      'https://example.com/photo.jpg',
    );
    mockedLaunchImageLibrary.mockResolvedValue({
      assets: [
        {
          uri: 'file:///photo.jpg',
          fileName: 'photo.jpg',
          type: 'image/jpeg',
          fileSize: 1024,
        },
      ],
    });

    const view = await render(<WriteView />);

    await fireEvent.press(view.getByLabelText('사진 첨부하기'));
    await waitFor(() =>
      expect(view.getByLabelText('첨부한 사진 미리보기')).toBeOnTheScreen(),
    );
    await fireEvent.press(view.getByLabelText('사진 다시 선택하기'));
    await waitFor(() =>
      expect(mockedLaunchImageLibrary).toHaveBeenCalledTimes(2),
    );
    await fireEvent.press(view.getByText('기록 수정하기'));

    await waitFor(() =>
      expect(mockedUploadPersonalPostPhoto).toHaveBeenCalledWith('personal-2', {
        uri: 'file:///photo.jpg',
        name: 'photo.jpg',
        type: 'image/jpeg',
      }),
    );
  });
});
