import {Platform} from 'react-native';
import {login, logout} from '@react-native-seoul/kakao-login';

export async function getKakaoAccessToken(): Promise<string> {
  if (Platform.OS === 'web') {
    throw new Error('카카오 로그인은 iOS 또는 Android 앱에서 이용해 주세요.');
  }
  const result = await login();
  if (!result.accessToken) {
    throw new Error('카카오 인증 정보를 받지 못했습니다. 다시 시도해 주세요.');
  }
  return result.accessToken;
}

export async function logoutKakao(): Promise<void> {
  if (Platform.OS !== 'web') {
    await logout();
  }
}
