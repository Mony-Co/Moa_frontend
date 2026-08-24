import React from 'react';
import {StyleSheet, View} from 'react-native';
import {SvgXml} from 'react-native-svg';

const moaLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect x="14" y="14" width="484" height="484" rx="122" fill="#FFFFFF" stroke="#EFE3D3" stroke-width="4"/>
  <rect x="15" y="15" width="482" height="482" rx="121" fill="#FFFFFF"/>
  <g transform="translate(48, 48) scale(2.6)">
    <path d="M30 62 Q80 25 130 62" fill="none"/>
    <text x="80" y="48" text-anchor="middle" font-family="MemomentKkukkukk" font-size="12" font-weight="bold" fill="#2E2B2A" letter-spacing="0.25em">Moa</text>
    <path d="M 40 100 C 40 50, 120 50, 120 100 Z" fill="#2E2B2A" stroke="#2E2B2A" stroke-width="2.5" stroke-linejoin="round" />
    <path d="M 40 100 C 37 76, 58 74, 68 84 C 72 88, 72 94, 71 100" fill="#FAF6EE" stroke="#2E2B2A" stroke-width="2" stroke-linecap="round" />
    <path d="M 38 84 C 33 84, 35 93, 38 95" fill="#FAF6EE" stroke="#2E2B2A" stroke-width="2" stroke-linecap="round" />
    <circle cx="48" cy="87" r="1.5" fill="#2E2B2A" /><circle cx="56" cy="90" r="1.5" fill="#2E2B2A" />
    <path d="M 51 92 Q 52 93.5 53 92" stroke="#2E2B2A" stroke-width="1.8" stroke-linecap="round" fill="none" />
    <path d="M 120 100 C 123 76, 102 74, 92 84 C 88 88, 88 94, 89 100" fill="#FAF6EE" stroke="#2E2B2A" stroke-width="2" stroke-linecap="round" />
    <path d="M 122 84 C 127 84, 125 93, 122 95" fill="#FAF6EE" stroke="#2E2B2A" stroke-width="2" stroke-linecap="round" />
    <circle cx="112" cy="87" r="1.5" fill="#2E2B2A" /><circle cx="104" cy="90" r="1.5" fill="#2E2B2A" />
    <path d="M 109 92 Q 108 93.5 107 92" stroke="#2E2B2A" stroke-width="1.8" stroke-linecap="round" fill="none" />
    <path d="M 62 100 C 62 82, 98 82, 98 100 Z" fill="#FAF6EE" stroke="#2E2B2A" stroke-width="2" stroke-linejoin="round" />
    <path d="M 72 90 Q 75 88 78 90 M 82 90 Q 85 88 88 90" stroke="#2E2B2A" stroke-width="1.8" stroke-linecap="round" fill="none" />
    <circle cx="80" cy="93" r="1.5" fill="#2E2B2A" />
    <ellipse cx="71" cy="100" rx="6.5" ry="4" fill="#FAF6EE" stroke="#2E2B2A" stroke-width="2" /><ellipse cx="89" cy="100" rx="6.5" ry="4" fill="#FAF6EE" stroke="#2E2B2A" stroke-width="2" />
    <text x="80" y="135" text-anchor="middle" font-family="MemomentKkukkukk" font-weight="bold" font-size="22" fill="#2E2B2A" letter-spacing="0.08em">모 아</text>
  </g>
</svg>`;

export function MoaLogo() {
  return (
    <View style={styles.frame} accessibilityLabel="모아 로고">
      <SvgXml xml={moaLogoSvg} width="100%" height="100%" />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: 196,
    height: 196,
    borderRadius: 48,
    backgroundColor: '#FFFFFF',
    shadowColor: '#B8A384',
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.42,
    shadowRadius: 20,
    elevation: 12,
  },
});
