import * as Keychain from 'react-native-keychain';
import {isSessionValid, StoredSession} from '../model/session';

const SERVICE = 'com.moa.app.session';

export async function saveSession(session: StoredSession): Promise<void> {
  const saved = await Keychain.setGenericPassword('moa', JSON.stringify(session), {
    service: SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  if (!saved) {
    throw new Error('로그인 정보를 안전하게 저장하지 못했습니다.');
  }
}

export async function getSession(): Promise<StoredSession | null> {
  const credentials = await Keychain.getGenericPassword({service: SERVICE});
  if (!credentials) {
    return null;
  }
  try {
    const session: unknown = JSON.parse(credentials.password);
    if (typeof session !== 'object' || session === null ||
      !('accessToken' in session) || typeof session.accessToken !== 'string' ||
      !('expiresAt' in session) || typeof session.expiresAt !== 'string' ||
      !isSessionValid(session as StoredSession)) {
      await clearSession();
      return null;
    }
    return session as StoredSession;
  } catch {
    await clearSession();
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await Keychain.resetGenericPassword({service: SERVICE});
}
