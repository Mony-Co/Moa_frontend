import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {MessageCircle} from 'lucide-react-native';
import {MoaLogo} from '../components/MoaLogo';
import {useApp} from '../state/AppContext';
import {colors, radius} from '../theme';

export function LoginScreen() {
  const {loginForDevelopment} = useApp();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.hero}>
          <MoaLogo />
          <Text style={styles.tagline}>
            일상의 조각들을 모아{'\n'}하루를 완성한다
          </Text>
        </View>
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            onPress={loginForDevelopment}
            style={({pressed}) => [
              styles.kakaoButton,
              pressed && styles.pressed,
            ]}>
            <MessageCircle
              size={21}
              color="#191919"
              fill="#191919"
              style={styles.kakaoIcon}
            />
            <Text style={styles.kakaoText}>카카오로 시작하기</Text>
          </Pressable>
          <Text style={styles.devNotice}>
            현재는 UI 확인용 개발 로그인입니다. 카카오 SDK는 서버 인증 API와
            함께 연결합니다.
          </Text>
          <Text style={styles.policy}>
            계속 진행하면 모아의 서비스 약관 및 개인정보 처리방침에 동의하게
            됩니다.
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
    paddingHorizontal: 24,
    paddingTop: 36,
    paddingBottom: 24,
  },
  hero: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  tagline: {
    marginTop: 36,
    textAlign: 'center',
    color: '#655D55',
    fontSize: 17,
    lineHeight: 27,
    fontWeight: '600',
  },
  footer: {gap: 12},
  kakaoButton: {
    height: 58,
    borderRadius: radius.md,
    backgroundColor: colors.kakao,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  kakaoIcon: {position: 'absolute', left: 22},
  kakaoText: {color: '#191919', fontSize: 15, fontWeight: '800'},
  pressed: {transform: [{scale: 0.985}], opacity: 0.85},
  devNotice: {
    textAlign: 'center',
    color: '#9B6D43',
    fontSize: 10,
    lineHeight: 15,
    paddingHorizontal: 20,
  },
  policy: {
    textAlign: 'center',
    color: '#AAA198',
    fontSize: 10,
    lineHeight: 15,
    paddingHorizontal: 18,
  },
});
