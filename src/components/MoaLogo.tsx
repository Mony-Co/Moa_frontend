import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors, radius} from '../theme';

export function MoaLogo() {
  return (
    <View style={styles.frame} accessibilityLabel="모아 로고">
      <Text style={styles.eyebrow}>Moa</Text>
      <View style={styles.cave}>
        <Text style={styles.puppies}>◡ ᴥ ◡</Text>
      </View>
      <Text style={styles.name}>모 아</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: 116,
    height: 116,
    borderWidth: 1.4,
    borderColor: colors.ink,
    borderRadius: 28,
    backgroundColor: colors.personal.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.ink,
    shadowOffset: {width: 3, height: 3},
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  eyebrow: {
    color: colors.ink,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 5,
  },
  cave: {
    width: 68,
    height: 34,
    borderTopLeftRadius: radius.pill,
    borderTopRightRadius: radius.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 5,
  },
  puppies: {
    color: colors.personal.background,
    fontSize: 13,
    fontWeight: '900',
  },
  name: {
    marginTop: 8,
    color: colors.ink,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 5,
  },
});
