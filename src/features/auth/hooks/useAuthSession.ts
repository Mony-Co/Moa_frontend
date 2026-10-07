import {useCallback, useEffect, useRef, useState} from 'react';
import {ApiError} from '../../../services/apiClient';
import {User} from '../../../types';
import {exchangeKakaoToken, fetchCurrentUser} from '../api/authApi';
import {getKakaoAccessToken, logoutKakao} from '../api/kakaoSdk';
import {clearSession, getSession, saveSession} from '../api/sessionStore';
import {isSessionValid, toUser} from '../model/session';

export type AuthStatus = 'restoring' | 'signedOut' | 'signingIn' | 'signedIn';

export function useAuthSession() {
  const [user, setUser] = useState<User | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>('restoring');
  const [authError, setAuthError] = useState<string | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const session = await getSession();
        if (session) {
          const currentUser = toUser(await fetchCurrentUser(session.accessToken));
          if (active) {
            setUser(currentUser);
            setAuthStatus('signedIn');
          }
          return;
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          await clearSession();
        } else if (active) {
          setAuthError('로그인 상태를 확인하지 못했습니다. 다시 로그인해 주세요.');
        }
      }
      if (active) {
        setAuthStatus('signedOut');
      }
    }
    restore();
    return () => {active = false;};
  }, []);

  const loginWithKakao = useCallback(async () => {
    if (inFlight.current) {
      return;
    }
    inFlight.current = true;
    setAuthStatus('signingIn');
    setAuthError(null);
    try {
      const kakaoAccessToken = await getKakaoAccessToken();
      const response = await exchangeKakaoToken(kakaoAccessToken);
      if (response.tokenType !== 'Bearer' || !isSessionValid(response)) {
        throw new Error('서버 로그인 정보가 올바르지 않습니다.');
      }
      const nextUser = toUser(response.user);
      await saveSession({accessToken: response.accessToken, expiresAt: response.expiresAt});
      setUser(nextUser);
      setAuthStatus('signedIn');
    } catch (error) {
      setAuthError(error instanceof ApiError && error.status === 401
        ? '카카오 인증이 만료되었습니다. 다시 시도해 주세요.'
        : error instanceof ApiError && error.code === 'KAKAO_UNAVAILABLE'
          ? '카카오 로그인 서비스에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.'
        : error instanceof Error && error.message.startsWith('카카오 로그인은')
          ? error.message
          : '로그인하지 못했습니다. 연결 상태를 확인하고 다시 시도해 주세요.');
      setAuthStatus('signedOut');
    } finally {
      inFlight.current = false;
    }
  }, []);

  const logout = useCallback(async () => {
    await clearSession();
    setUser(null);
    setAuthStatus('signedOut');
    setAuthError(null);
    try {
      await logoutKakao();
    } catch {
      // Local session has already been removed; SDK logout failure cannot reauthorize it.
    }
  }, []);

  return {user, authStatus, authError, loginWithKakao, logout};
}
