import React, { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { TestIDs } from '../../shared/testIDs';
import { api, messageFor } from '../api/client';
import { useSession } from '../store/session';
import { Banner, Button, Field, Page } from '../ui/components';
import { styles } from '../ui/styles';

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const notice = useSession(state => state.notice);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const { token, user } = await api.login(email, password);
      useSession.getState().signIn(token, user);
    } catch (failure) {
      setError(messageFor(failure));
      setBusy(false);
    }
  };

  return (
    <Page title="WindCheck">
      <ScrollView testID={TestIDs.login.screen} keyboardShouldPersistTaps="handled">
        <Text style={[styles.text, styles.muted]}>Sign in to see your turbine work orders.</Text>
        {notice ? (
          <Banner tone="warning" testID={TestIDs.login.notice}>
            {notice}
          </Banner>
        ) : null}
        <Field
          label="Email"
          testID={TestIDs.login.email}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />
        <Field
          label="Password"
          testID={TestIDs.login.password}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {error ? (
          <Banner tone="danger" testID={TestIDs.login.error}>
            {error}
          </Banner>
        ) : null}
        <Button label="Sign in" testID={TestIDs.login.submit} onPress={submit} disabled={busy} />
      </ScrollView>
    </Page>
  );
}
