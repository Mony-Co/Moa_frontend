import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    __DEV__: true,
  },
  resolve: {
    alias: [
      {
        find: /^\.\.\/assets\/emotionImages$/,
        replacement: '/src/assets/emotionImages.web.ts',
      },
      {
        find: 'react-native-safe-area-context',
        replacement: '/src/web/SafeAreaView.tsx',
      },
      {find: 'lucide-react-native', replacement: 'lucide-react'},
      {
        find: 'react-native-svg',
        replacement: '/src/web/ReactNativeSvg.tsx',
      },
      {find: /^react-native$/, replacement: 'react-native-web'},
    ],
    extensions: [
      '.web.tsx',
      '.web.ts',
      '.web.jsx',
      '.web.js',
      '.tsx',
      '.ts',
      '.jsx',
      '.js',
      '.json',
    ],
  },
  optimizeDeps: {
    exclude: [
      'lucide-react-native',
      'react-native',
      'react-native-safe-area-context',
      'react-native-svg',
    ],
  },
  server: {
    host: '0.0.0.0',
  },
});
