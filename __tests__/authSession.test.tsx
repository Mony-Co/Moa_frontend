import {act, renderHook, waitFor} from '@testing-library/react-native';
import {useAuthSession} from '../src/features/auth/hooks/useAuthSession';
import {exchangeKakaoToken, fetchCurrentUser} from '../src/features/auth/api/authApi';
import {getKakaoAccessToken, logoutKakao} from '../src/features/auth/api/kakaoSdk';
import {clearSession, getSession, saveSession} from '../src/features/auth/api/sessionStore';
import {ApiError} from '../src/services/apiClient';

jest.mock('../src/features/auth/api/authApi', () => ({
  exchangeKakaoToken: jest.fn(), fetchCurrentUser: jest.fn(),
}));
jest.mock('../src/features/auth/api/kakaoSdk', () => ({
  getKakaoAccessToken: jest.fn(), logoutKakao: jest.fn(),
}));
jest.mock('../src/features/auth/api/sessionStore', () => ({
  clearSession: jest.fn(), getSession: jest.fn(), saveSession: jest.fn(),
}));

const loginResponse = {
  accessToken: 'test-moa-token', tokenType: 'Bearer',
  expiresAt: '2030-01-01T00:00:00Z', newUser: true,
  user: {id: 7, nickname: '테스트', profileImageUrl: null},
};

describe('카카오 세션', () => {
  beforeEach(() => {
    jest.mocked(getSession).mockReset();
    jest.mocked(getKakaoAccessToken).mockReset();
    jest.mocked(exchangeKakaoToken).mockReset();
    jest.mocked(fetchCurrentUser).mockReset();
    jest.mocked(saveSession).mockReset();
    jest.mocked(clearSession).mockReset();
    jest.mocked(logoutKakao).mockReset();
    jest.mocked(getSession).mockResolvedValue(null);
    jest.mocked(getKakaoAccessToken).mockResolvedValue('test-kakao-token');
    jest.mocked(exchangeKakaoToken).mockResolvedValue(loginResponse);
    jest.mocked(saveSession).mockResolvedValue();
    jest.mocked(clearSession).mockResolvedValue();
    jest.mocked(logoutKakao).mockResolvedValue();
  });
  afterEach(() => {jest.clearAllMocks();});

  it('서버 확인 뒤에만 로그인 상태가 되고 토큰을 안전한 저장소에 둔다', async () => {
    const view = await renderHook(useAuthSession);
    await waitFor(() => expect(view.result.current.authStatus).toBe('signedOut'));
    await act(async () => {await view.result.current.loginWithKakao();});
    expect(exchangeKakaoToken).toHaveBeenCalledWith('test-kakao-token');
    expect(saveSession).toHaveBeenCalledWith({
      accessToken: 'test-moa-token', expiresAt: loginResponse.expiresAt,
    });
    expect(view.result.current.user).toEqual({id: '7', nickname: '테스트', profileImageUrl: undefined});
  });

  it('서버 거절이나 잘못된 응답에는 진입하지 않고 재시도할 수 있다', async () => {
    jest.mocked(exchangeKakaoToken).mockRejectedValueOnce(new ApiError(401, 'INVALID_KAKAO_TOKEN', '인증 실패'));
    const view = await renderHook(useAuthSession);
    await waitFor(() => expect(view.result.current.authStatus).toBe('signedOut'));
    await act(async () => {await view.result.current.loginWithKakao();});
    expect(view.result.current.user).toBeNull();
    expect(view.result.current.authError).toContain('만료');
    expect(saveSession).not.toHaveBeenCalled();

    jest.mocked(exchangeKakaoToken).mockResolvedValueOnce({...loginResponse, expiresAt: '2020-01-01T00:00:00Z'});
    await act(async () => {await view.result.current.loginWithKakao();});
    expect(view.result.current.user).toBeNull();
    expect(saveSession).not.toHaveBeenCalled();

    await act(async () => {await view.result.current.loginWithKakao();});
    expect(view.result.current.authStatus).toBe('signedIn');
  });

  it('카카오 서버 장애를 안내하고 로그인 화면에서 재시도할 수 있다', async () => {
    jest.mocked(exchangeKakaoToken).mockRejectedValueOnce(new ApiError(502, 'KAKAO_UNAVAILABLE', '카카오 서비스 오류'));
    const view = await renderHook(useAuthSession);
    await waitFor(() => expect(view.result.current.authStatus).toBe('signedOut'));

    await act(async () => {await view.result.current.loginWithKakao();});
    expect(view.result.current.authError).toContain('카카오 로그인 서비스에 연결할 수 없습니다');
    expect(view.result.current.user).toBeNull();
    expect(saveSession).not.toHaveBeenCalled();

    await act(async () => {await view.result.current.loginWithKakao();});
    expect(view.result.current.authStatus).toBe('signedIn');
  });

  it('진행 중 중복 제출을 막고 저장 실패 시 로그인시키지 않는다', async () => {
    let release!: (value: typeof loginResponse) => void;
    jest.mocked(exchangeKakaoToken).mockImplementationOnce(() => new Promise(resolve => {release = resolve;}));
    jest.mocked(saveSession).mockRejectedValueOnce(new Error('저장 실패'));
    const view = await renderHook(useAuthSession);
    await waitFor(() => expect(view.result.current.authStatus).toBe('signedOut'));
    let first!: Promise<void>;
    await act(async () => {first = view.result.current.loginWithKakao();});
    await act(async () => {await view.result.current.loginWithKakao();});
    expect(exchangeKakaoToken).toHaveBeenCalledTimes(1);
    await act(async () => {release(loginResponse); await first;});
    expect(view.result.current.user).toBeNull();
    expect(view.result.current.authStatus).toBe('signedOut');
  });

  it('저장된 세션을 서버에서 확인하고 401이면 삭제한다', async () => {
    jest.mocked(getSession).mockResolvedValueOnce({accessToken: 'test-moa-token', expiresAt: loginResponse.expiresAt});
    jest.mocked(fetchCurrentUser).mockRejectedValueOnce(new ApiError(401, 'UNAUTHORIZED', '인증 필요'));
    const view = await renderHook(useAuthSession);
    await waitFor(() => expect(view.result.current.authStatus).toBe('signedOut'));
    expect(clearSession).toHaveBeenCalledTimes(1);
    expect(view.result.current.user).toBeNull();
  });
});
