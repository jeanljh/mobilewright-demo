import { Platform } from 'react-native';

// An Android emulator reaches the host's localhost as 10.0.2.2.
export const DEFAULT_API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:4010' : 'http://localhost:4010';
