import {apiRequest} from '../../../services/apiClient';
import {LoginResponse} from '../model/session';

export function exchangeKakaoToken(accessToken: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/kakao', {
    method: 'POST',
    body: {accessToken},
  });
}

export function fetchCurrentUser(accessToken: string): Promise<LoginResponse['user']> {
  return apiRequest<LoginResponse['user']>('/auth/me', {accessToken});
}
