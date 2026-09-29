import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { WriteView } from '../src/screens/WriteView';
import {
  fetchRecommendedPersonalTags,
  updatePersonalPost,
  uploadPersonalPostPhoto,
} from '../src/services/personalFeed';
import {
  createFriendPost,
  deleteFriendPostPhoto,
  fetchRecommendedFriendTags,
  updateFriendPost,
  uploadFriendPostPhoto,
} from '../src/features/friend-feed/api/friendFeedApi';
import { useApp } from '../src/state/AppContext';

jest.mock('../src/services/personalFeed', () => ({
  fetchRecommendedPersonalTags: jest.fn(),
  updatePersonalPost: jest.fn(),
  uploadPersonalPostPhoto: jest.fn(),
}));

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(),
}));

jest.mock('../src/features/friend-feed/api/friendFeedApi', () => ({
  createFriendPost: jest.fn(),
  deleteFriendPostPhoto: jest.fn(),
  fetchRecommendedFriendTags: jest.fn(),
  updateFriendPost: jest.fn(),
  uploadFriendPostPhoto: jest.fn(),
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
const mockedCreateFriendPost = jest.mocked(createFriendPost);
const mockedUpdateFriendPost = jest.mocked(updateFriendPost);
const mockedDeleteFriendPostPhoto = jest.mocked(deleteFriendPostPhoto);
const mockedFetchRecommendedFriendTags = jest.mocked(
  fetchRecommendedFriendTags,
);
const mockedUploadFriendPostPhoto = jest.mocked(uploadFriendPostPhoto);

describe('WriteView', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetchRecommendedPersonalTags.mockResolvedValue([]);
    mockedFetchRecommendedFriendTags.mockResolvedValue([]);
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

  it('친구 테마에서는 선택한 그룹에 기록을 저장한다', async () => {
    const setActiveTab = jest.fn();
    mockedUseApp.mockReturnValue({
      currentTheme: 'friends',
      selectedGroup: {
        id: 'group_1',
        name: '모아 메이트',
        inviteCode: 'MOA104',
        members: [{id: 'user-1', nickname: '은정'}],
      },
      clearPersonalPostEdit: jest.fn(),
      setActiveTab,
      editingPersonalPost: null,
    } as unknown as ReturnType<typeof useApp>);
    mockedCreateFriendPost.mockResolvedValue(42);

    const view = await render(<WriteView />);

    expect(view.getByText('모아 메이트 공유')).toBeOnTheScreen();
    expect(view.getByText('추천 태그')).toBeOnTheScreen();
    await fireEvent.press(view.getByLabelText('joy 감정 이미지'));
    await fireEvent.changeText(
      view.getByPlaceholderText(
        '마무리되는 하루와 만난 나만의 순간이에요. 오늘의 감정이나 일을 솔직하게 적어보세요...',
      ),
      '친구들과 나누는 오늘의 기록',
    );
    await fireEvent.changeText(
      view.getByPlaceholderText('태그 입력 후 Enter 또는 스페이스바'),
      '산책',
    );
    await fireEvent.press(view.getByLabelText('태그 추가'));
    await fireEvent.press(view.getByText('친구들과 공유하기'));

    await waitFor(() =>
      expect(mockedCreateFriendPost).toHaveBeenCalledWith('group_1', {
        emotion: 'joy',
        content: '친구들과 나누는 오늘의 기록',
        tags: ['산책'],
      }),
    );
    expect(setActiveTab).toHaveBeenCalledWith('feed');
  });

  it('내 친구 글을 기존 작성 화면에서 수정하고 첨부 사진을 삭제한다', async () => {
    const clearFriendPostEdit = jest.fn();
    const setActiveTab = jest.fn();
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {
        id: 'group_1',
        name: '모아 메이트',
        members: [{id: 'user_me', nickname: '나'}],
      },
      editingPersonalPost: null,
      editingFriendPost: {
        id: 'friend-1',
        author: {id: 'server-user', nickname: '나'},
        authorOwned: true,
        emotion: 'joy',
        content: '기존 공유 글',
        tags: ['기존태그'],
        photoUrl: 'http://example.com/photo.jpg',
        createdAt: '2026-09-29T10:00:00Z',
        type: 'friend_post',
        groupId: 'group_1',
        reactions: {like: [], support: [], hug: []},
      },
      clearFriendPostEdit,
      setActiveTab,
    } as unknown as ReturnType<typeof useApp>);
    mockedUpdateFriendPost.mockResolvedValue(undefined);
    mockedDeleteFriendPostPhoto.mockResolvedValue(undefined);

    const view = await render(<WriteView />);

    expect(view.getByText('✍ 공유 글 수정하기')).toBeOnTheScreen();
    expect(view.getByDisplayValue('기존 공유 글')).toBeOnTheScreen();
    expect(view.getAllByText('#기존태그').at(0)).toBeOnTheScreen();
    await fireEvent.press(view.getByLabelText('sadness 감정 이미지'));
    await fireEvent.press(view.getByLabelText('첨부 사진 삭제하기'));
    await fireEvent.press(view.getByText('공유 글 수정하기'));

    await waitFor(() =>
      expect(mockedUpdateFriendPost).toHaveBeenCalledWith(
        'group_1',
        'friend-1',
        {emotion: 'sadness', content: '기존 공유 글', tags: ['기존태그']},
      ),
    );
    expect(mockedDeleteFriendPostPhoto).toHaveBeenCalledWith(
      'group_1',
      'friend-1',
    );
    expect(clearFriendPostEdit).toHaveBeenCalledTimes(1);
    expect(setActiveTab).toHaveBeenCalledWith('feed');
  });

  it('친구 글 수정 실패 후 입력을 유지해 다시 시도할 수 있다', async () => {
    const setActiveTab = jest.fn();
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '모아 메이트', members: []},
      editingPersonalPost: null,
      editingFriendPost: {
        id: 'friend-1',
        author: {id: 'server-user', nickname: '나'},
        authorOwned: true,
        emotion: 'joy',
        content: '기존 공유 글',
        tags: [],
        createdAt: '2026-09-29T10:00:00Z',
        type: 'friend_post',
        groupId: 'group_1',
        reactions: {like: [], support: [], hug: []},
      },
      clearFriendPostEdit: jest.fn(),
      setActiveTab,
    } as unknown as ReturnType<typeof useApp>);
    mockedUpdateFriendPost.mockRejectedValueOnce(new Error('네트워크 오류'));
    mockedUpdateFriendPost.mockResolvedValueOnce(undefined);

    const view = await render(<WriteView />);

    await fireEvent.press(view.getByText('공유 글 수정하기'));
    expect(await view.findByText('네트워크 오류')).toBeOnTheScreen();
    expect(view.getByDisplayValue('기존 공유 글')).toBeOnTheScreen();
    expect(setActiveTab).not.toHaveBeenCalled();
    await fireEvent.press(view.getByText('공유 글 수정하기'));
    await waitFor(() => expect(setActiveTab).toHaveBeenCalledWith('feed'));
    expect(mockedUpdateFriendPost).toHaveBeenCalledTimes(2);
  });

  it('작성자 권한이 없는 친구 글은 수정 요청을 보내지 않는다', async () => {
    mockedUseApp.mockReturnValue({
      user: {id: 'user_me', nickname: '나'},
      currentTheme: 'friends',
      selectedGroup: {id: 'group_1', name: '모아 메이트', members: []},
      editingPersonalPost: null,
      editingFriendPost: {
        id: 'friend-1',
        author: {id: 'server-user', nickname: '친구'},
        authorOwned: false,
        emotion: 'joy',
        content: '친구 글',
        tags: [],
        createdAt: '2026-09-29T10:00:00Z',
        type: 'friend_post',
        groupId: 'group_1',
        reactions: {like: [], support: [], hug: []},
      },
      clearFriendPostEdit: jest.fn(),
      setActiveTab: jest.fn(),
    } as unknown as ReturnType<typeof useApp>);

    const view = await render(<WriteView />);

    await fireEvent.press(view.getByText('공유 글 수정하기'));
    expect(await view.findByText('이 게시글을 수정할 권한이 없어요.')).toBeOnTheScreen();
    expect(mockedUpdateFriendPost).not.toHaveBeenCalled();
  });

  it('친구 기록에도 사진을 저장 뒤 업로드한다', async () => {
    const setActiveTab = jest.fn();
    mockedUseApp.mockReturnValue({
      currentTheme: 'friends',
      selectedGroup: {
        id: 'group_1',
        name: '모아 메이트',
        inviteCode: 'MOA104',
        members: [{id: 'user-1', nickname: '은정'}],
      },
      clearPersonalPostEdit: jest.fn(),
      setActiveTab,
      editingPersonalPost: null,
    } as unknown as ReturnType<typeof useApp>);
    mockedCreateFriendPost.mockResolvedValue(42);
    mockedUploadFriendPostPhoto.mockResolvedValue(
      'http://localhost:8080/api/v1/groups/group_1/posts/42/photo/example.jpg',
    );
    mockedLaunchImageLibrary.mockResolvedValue({
      assets: [
        {
          uri: 'file:///friend-photo.jpg',
          fileName: 'friend-photo.jpg',
          type: 'image/jpeg',
          fileSize: 1024,
        },
      ],
    });

    const view = await render(<WriteView />);

    await fireEvent.press(view.getByLabelText('joy 감정 이미지'));
    await fireEvent.press(view.getByLabelText('사진 첨부하기'));
    await fireEvent.press(view.getByText('친구들과 공유하기'));

    await waitFor(() =>
      expect(mockedUploadFriendPostPhoto).toHaveBeenCalledWith(
        'group_1',
        '42',
        {
          uri: 'file:///friend-photo.jpg',
          name: 'friend-photo.jpg',
          type: 'image/jpeg',
        },
      ),
    );
    expect(setActiveTab).toHaveBeenCalledWith('feed');
  });

  it('친구 사진 업로드 실패 시 같은 글에 다시 시도한다', async () => {
    mockedUseApp.mockReturnValue({
      currentTheme: 'friends',
      selectedGroup: {
        id: 'group_1',
        name: '모아 메이트',
        inviteCode: 'MOA104',
        members: [{id: 'user-1', nickname: '은정'}],
      },
      clearPersonalPostEdit: jest.fn(),
      setActiveTab: jest.fn(),
      editingPersonalPost: null,
    } as unknown as ReturnType<typeof useApp>);
    mockedCreateFriendPost.mockResolvedValue(42);
    mockedUploadFriendPostPhoto
      .mockRejectedValueOnce(new Error('업로드 실패'))
      .mockResolvedValueOnce(
        'http://localhost:8080/api/v1/groups/group_1/posts/42/photo/example.jpg',
      );
    mockedLaunchImageLibrary.mockResolvedValue({
      assets: [
        {
          uri: 'file:///friend-photo.jpg',
          fileName: 'friend-photo.jpg',
          type: 'image/jpeg',
          fileSize: 1024,
        },
      ],
    });

    const view = await render(<WriteView />);

    await fireEvent.press(view.getByLabelText('joy 감정 이미지'));
    await fireEvent.press(view.getByLabelText('사진 첨부하기'));
    await fireEvent.press(view.getByText('친구들과 공유하기'));
    await waitFor(() =>
      expect(
        view.getByText(
          '글은 저장되었지만 사진을 처리하지 못했어요. 다시 눌러 사진 업로드를 재시도해 주세요.',
        ),
      ).toBeOnTheScreen(),
    );

    await fireEvent.press(view.getByText('친구들과 공유하기'));

    await waitFor(() =>
      expect(mockedUploadFriendPostPhoto).toHaveBeenCalledTimes(2),
    );
    expect(mockedCreateFriendPost).toHaveBeenCalledTimes(1);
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
