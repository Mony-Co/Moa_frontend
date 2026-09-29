import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {MessageCircle} from 'lucide-react-native';
import {MoaLogo} from '../components/MoaLogo';
import {useApp} from '../state/AppContext';
import {colors} from '../theme';

export function LoginScreen() {
  const {authStatus, authError, loginWithKakao} = useApp();
  const isLoading = authStatus === 'signingIn';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.hero}>
          <MoaLogo />
          <View style={styles.tagline}>
            <Text style={styles.taglineFirstLine}>“일상의 조각들을 모아</Text>
            <View style={styles.taglineHighlight}>
              <Text style={styles.taglineSecondLine}>하루를 완성한다”</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="카카오 로그인"
            accessibilityState={{disabled: isLoading, busy: isLoading}}
            onPress={loginWithKakao}
            disabled={isLoading}
            style={({pressed}) => [
              styles.kakaoButton,
              pressed && styles.pressed,
              isLoading && styles.disabled,
            ]}>
            {isLoading ? <ActivityIndicator color="#191919" /> : <MessageCircle
              size={16}
              color="#191919"
              fill="#191919"
              style={styles.kakaoIcon}
            />}
            <Text style={styles.kakaoText}>{isLoading ? '로그인 중...' : '카카오 로그인'}</Text>
          </Pressable>
          {authError ? <Text accessibilityRole="alert" style={styles.error}>{authError}</Text> : null}
          <Text style={styles.policy}>
            시작 시 모아의 서비스 약관 및 개인정보 처리방침에 동의합니다.
          </Text>
        </View>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: colors.personal.background},
  content: {
    flex: 1,
    paddingHorizontal: 34,
    paddingTop: 18,
    paddingBottom: 28,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 22,
  },
  tagline: {
    alignItems: 'center',
    marginTop: 24,
    paddingVertical: 6,
    transform: [{translateY: 12}],
  },
  taglineFirstLine: {
    color: '#4D4B47',
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '600',
    letterSpacing: -1.1,
  },
  taglineHighlight: {
    marginTop: 1,
    paddingHorizontal: 1,
    borderBottomWidth: 8,
    borderBottomColor: '#FFE0B5',
    borderRadius: 4,
  },
  taglineSecondLine: {
    marginBottom: -7,
    color: colors.personal.accent,
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -1.1,
  },
  footer: {gap: 18},
  kakaoButton: {
    height: 66,
    borderRadius: 20,
    backgroundColor: colors.kakao,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  kakaoIcon: {position: 'absolute', left: 36},
  kakaoText: {color: '#191919', fontSize: 19, fontWeight: '700'},
  policy: {
    textAlign: 'center',
    color: '#B9B5AD',
    fontSize: 14,
    lineHeight: 19,
    paddingHorizontal: 10,
  },
  error: {textAlign: 'center', color: '#B42318', fontSize: 14},
  pressed: {opacity: 0.82},
  disabled: {opacity: 0.4},
});
