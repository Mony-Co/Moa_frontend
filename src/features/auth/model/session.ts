import {User} from '../../../types';

export interface StoredSession {
  accessToken: string;
  expiresAt: string;
}

export interface LoginResponse extends StoredSession {
  tokenType: string;
  newUser: boolean;
  user: {
    id: number;
    nickname: string;
    profileImageUrl: string | null;
  };
}

export function isSessionValid(session: StoredSession): boolean {
  return Boolean(session.accessToken) &&
    Number.isFinite(Date.parse(session.expiresAt)) &&
    Date.parse(session.expiresAt) > Date.now();
}

export function toUser(response: LoginResponse['user']): User {
  if (!Number.isSafeInteger(response.id) || response.id < 1 || !response.nickname.trim()) {
    throw new Error('서버 사용자 정보가 올바르지 않습니다.');
  }
  return {
    id: String(response.id),
    nickname: response.nickname,
    profileImageUrl: response.profileImageUrl ?? undefined,
  };
}
