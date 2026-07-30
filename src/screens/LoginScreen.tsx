import React, {useState} from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {MessageCircle, UserRound, X} from 'lucide-react-native';
import {MoaLogo} from '../components/MoaLogo';
import {useApp} from '../state/AppContext';
import {colors} from '../theme';

export function LoginScreen() {
  const {loginForDevelopment} = useApp();
  const [nicknameOpen, setNicknameOpen] = useState(false);
  const [nickname, setNickname] = useState('은정');

  const start = () => {
    if (!nickname.trim()) {
      return;
    }
    setNicknameOpen(false);
    loginForDevelopment();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.hero}>
          <MoaLogo />
          <Text style={styles.tagline}>“일상의 조각들을 모아 하루를 완성한다”</Text>
        </View>

        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setNicknameOpen(true)}
            style={({pressed}) => [
              styles.kakaoButton,
              pressed && styles.pressed,
            ]}>
            <MessageCircle
              size={16}
              color="#191919"
              fill="#191919"
              style={styles.kakaoIcon}
            />
            <Text style={styles.kakaoText}>카카오 로그인</Text>
          </Pressable>
          <Text style={styles.policy}>
            계속 진행하면 모아의 서비스 약관 및 개인정보 처리방침에 동의하게
            됩니다.
          </Text>
        </View>
      </View>

      <Modal
        visible={nicknameOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setNicknameOpen(false)}>
        <Pressable
          style={styles.backdrop}
          onPress={() => setNicknameOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => undefined}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>닉네임 설정</Text>
              <Pressable
                accessibilityLabel="닉네임 설정 닫기"
                onPress={() => setNicknameOpen(false)}
                style={styles.closeButton}>
                <X size={18} color={colors.muted} />
              </Pressable>
            </View>
            <Text style={styles.label}>닉네임</Text>
            <View style={styles.inputWrap}>
              <UserRound size={15} color={colors.muted} />
              <TextInput
                accessibilityLabel="닉네임"
                value={nickname}
                onChangeText={setNickname}
                maxLength={10}
                placeholder="닉네임을 입력하세요"
                placeholderTextColor="#B5B4AF"
                style={styles.input}
              />
            </View>
            <Text style={styles.hint}>최대 10자까지 입력할 수 있습니다.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={start}
              disabled={!nickname.trim()}
              style={[
                styles.startButton,
                !nickname.trim() && styles.disabled,
              ]}>
              <Text style={styles.startText}>시작하기</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: colors.personal.background},
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  hero: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  tagline: {
    marginTop: 28,
    textAlign: 'center',
    color: '#4D4B47',
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
  },
  footer: {gap: 12},
  kakaoButton: {
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.kakao,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  kakaoIcon: {position: 'absolute', left: 18},
  kakaoText: {color: '#191919', fontSize: 13, fontWeight: '800'},
  policy: {
    textAlign: 'center',
    color: '#B2AEA7',
    fontSize: 8,
    lineHeight: 13,
    paddingHorizontal: 18,
  },
  pressed: {opacity: 0.82},
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(30,29,27,0.3)',
  },
  sheet: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: colors.white,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {fontSize: 17, fontWeight: '900', color: colors.ink},
  closeButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 12,
    marginBottom: 7,
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
  },
  inputWrap: {
    height: 46,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.personal.accent,
    borderRadius: 9,
  },
  input: {flex: 1, marginLeft: 8, color: colors.ink, fontSize: 13},
  hint: {marginTop: 6, fontSize: 8, color: colors.muted},
  startButton: {
    height: 47,
    marginTop: 20,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.personal.accent,
  },
  disabled: {opacity: 0.4},
  startText: {fontSize: 12, color: colors.white, fontWeight: '900'},
});
