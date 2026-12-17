import { Alert } from 'react-native';
import { useSession } from '../store/session';

export function confirmSignOut() {
  Alert.alert('Sign out?', 'Unsent inspections stay on this device.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Sign out', onPress: () => useSession.getState().signOut() },
  ]);
}
