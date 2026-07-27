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
    width: 190,
    height: 190,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 42,
    backgroundColor: colors.personal.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.ink,
    shadowOffset: {width: 5, height: 5},
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
  eyebrow: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 5,
    marginBottom: 8,
  },
  cave: {
    width: 112,
    height: 58,
    borderTopLeftRadius: radius.pill,
    borderTopRightRadius: radius.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 9,
  },
  puppies: {
    color: colors.personal.background,
    fontSize: 21,
    fontWeight: '900',
  },
  name: {
    marginTop: 14,
    color: colors.ink,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 7,
  },
});
