import React from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {AppProvider, useApp} from './src/state/AppContext';
import {LoginScreen} from './src/screens/LoginScreen';
import {ThemeSelectionScreen} from './src/screens/ThemeSelectionScreen';
import {MainScreen} from './src/screens/MainScreen';

type RootStackParamList = {
  Login: undefined;
  ThemeSelection: undefined;
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootNavigator() {
  const {user, hasSelectedInitialTheme} = useApp();

  return (
    <Stack.Navigator screenOptions={{headerShown: false, animation: 'fade'}}>
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : !hasSelectedInitialTheme ? (
        <Stack.Screen name="ThemeSelection" component={ThemeSelectionScreen} />
      ) : (
        <Stack.Screen name="Main" component={MainScreen} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" backgroundColor="#FAF6EE" />
        <RootNavigator />
      </NavigationContainer>
    </AppProvider>
  );
}
