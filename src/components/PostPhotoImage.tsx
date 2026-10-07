import React, {useEffect, useRef, useState} from 'react';
import {Image, ImageStyle, Pressable, StyleProp, StyleSheet, Text, View} from 'react-native';
import {API_BASE_URL} from '../config/api';
import {getSession} from '../features/auth/api/sessionStore';

interface PostPhotoImageProps {
  photoUrl: string;
  style: StyleProp<ImageStyle>;
}

export function PostPhotoImage({photoUrl, style}: PostPhotoImageProps) {
  const isProtectedPhoto = photoUrl.startsWith(`${API_BASE_URL}/groups/`) &&
    photoUrl.includes('/photo/');
  const accessToken = useRef<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    isProtectedPhoto ? 'loading' : 'ready',
  );

  useEffect(() => {
    if (!isProtectedPhoto) {
      accessToken.current = null;
      setStatus('ready');
      return;
    }
    let active = true;
    accessToken.current = null;
    setStatus('loading');
    getSession()
      .then(session => {
        if (!active) {
          return;
        }
        accessToken.current = session?.accessToken ?? null;
        setStatus(accessToken.current ? 'ready' : 'error');
      })
      .catch(() => {
        if (active) {
          setStatus('error');
        }
      });
    return () => {
      active = false;
      accessToken.current = null;
    };
  }, [isProtectedPhoto, photoUrl, attempt]);

  if (status === 'error') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="사진 다시 불러오기"
        onPress={() => setAttempt(current => current + 1)}
        style={[style, styles.status]}>
        <Text style={styles.statusText}>사진을 불러오지 못했어요. 다시 시도해 주세요.</Text>
      </Pressable>
    );
  }
  if (status === 'loading') {
    return (
      <View accessibilityLabel="사진 불러오는 중" style={[style, styles.status]}>
        <Text style={styles.statusText}>사진 불러오는 중...</Text>
      </View>
    );
  }

  return (
    <Image
      key={attempt}
      accessibilityLabel="첨부 사진"
      onError={() => setStatus('error')}
      source={{
        uri: photoUrl,
        ...(isProtectedPhoto && accessToken.current
          ? {headers: {Authorization: `Bearer ${accessToken.current}`}}
          : {}),
      }}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  status: {alignItems: 'center', justifyContent: 'center'},
  statusText: {color: '#FFFFFF', textAlign: 'center'},
});
