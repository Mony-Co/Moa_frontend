import React from 'react';
import {fireEvent, render, waitFor} from '@testing-library/react-native';
import {PostPhotoImage} from '../src/components/PostPhotoImage';
import {API_BASE_URL} from '../src/config/api';
import {getSession} from '../src/features/auth/api/sessionStore';

jest.mock('../src/features/auth/api/sessionStore', () => ({
  getSession: jest.fn(),
}));

const mockedGetSession = getSession as jest.MockedFunction<typeof getSession>;

describe('PostPhotoImage', () => {
  beforeEach(() => {
    mockedGetSession.mockReset();
  });

  it('그룹 사진에만 저장된 로그인 토큰을 요청 헤더로 보낸다', async () => {
    mockedGetSession.mockResolvedValue({
      accessToken: 'example-access-token',
      expiresAt: '2099-01-01T00:00:00Z',
    });
    const photoUrl = `${API_BASE_URL}/groups/1/posts/2/photo/example.jpg`;
    const view = await render(<PostPhotoImage photoUrl={photoUrl} style={{height: 100}} />);

    await waitFor(() => {
      expect(view.getByLabelText('첨부 사진').props.source).toEqual({
        uri: photoUrl,
        headers: {Authorization: 'Bearer example-access-token'},
      });
    });
  });

  it('외부 사진에는 로그인 토큰을 보내지 않는다', async () => {
    const photoUrl = 'https://example.com/photo.jpg';
    const view = await render(<PostPhotoImage photoUrl={photoUrl} style={{height: 100}} />);

    expect(view.getByLabelText('첨부 사진').props.source).toEqual({uri: photoUrl});
    expect(mockedGetSession).not.toHaveBeenCalled();
  });

  it('세션을 읽지 못하면 재시도할 수 있다', async () => {
    mockedGetSession
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        accessToken: 'example-access-token',
        expiresAt: '2099-01-01T00:00:00Z',
      });
    const photoUrl = `${API_BASE_URL}/groups/1/posts/2/photo/example.jpg`;
    const view = await render(<PostPhotoImage photoUrl={photoUrl} style={{height: 100}} />);

    const retry = await view.findByLabelText('사진 다시 불러오기');
    await fireEvent.press(retry);

    await waitFor(() => {
      expect(view.getByLabelText('첨부 사진')).toBeOnTheScreen();
    });
    expect(mockedGetSession).toHaveBeenCalledTimes(2);
  });
});
