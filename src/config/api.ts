import {Platform} from 'react-native';

const localHost = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

export const API_BASE_URL = __DEV__
  ? `http://${localHost}:8080/api/v1`
  : 'https://api.example.moa.kr/api/v1';
