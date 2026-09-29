import React from 'react';
import {ActivityIndicator, StatusBar, StyleSheet, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AppProvider, useApp} from './src/state/AppContext';
import {LoginScreen} from './src/screens/LoginScreen';
import {ThemeSelectionScreen} from './src/screens/ThemeSelectionScreen';
import {MainScreen} from './src/screens/MainScreen';

function RootNavigator() {
  const {user, authStatus, hasSelectedInitialTheme} = useApp();

  if (authStatus === 'restoring') {
    return <View style={styles.restoring}><ActivityIndicator accessibilityLabel="로그인 상태 확인 중" /></View>;
  }

  if (!user) {
    return <LoginScreen />;
  }

  if (!hasSelectedInitialTheme) {
    return <ThemeSelectionScreen />;
  }

  return <MainScreen />;
}

export default function App() {
  return (
    <AppProvider>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#FAF6EE" />
        <RootNavigator />
      </SafeAreaProvider>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  restoring: {flex: 1, justifyContent: 'center'},
});
