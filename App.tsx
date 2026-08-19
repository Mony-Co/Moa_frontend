import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AppProvider, useApp} from './src/state/AppContext';
import {LoginScreen} from './src/screens/LoginScreen';
import {ThemeSelectionScreen} from './src/screens/ThemeSelectionScreen';
import {MainScreen} from './src/screens/MainScreen';

function RootNavigator() {
  const {user, hasSelectedInitialTheme} = useApp();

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
