import React, {PropsWithChildren} from 'react';
import {View, ViewProps} from 'react-native';

export function SafeAreaView({children, ...props}: PropsWithChildren<ViewProps>) {
  return <View {...props}>{children}</View>;
}

export function SafeAreaProvider({children}: PropsWithChildren) {
  return <>{children}</>;
}
