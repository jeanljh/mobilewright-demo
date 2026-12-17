import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import type { InspectionWithOrder } from '../../shared/apiTypes';
import { CHECKLIST, MEASUREMENTS } from '../../shared/rules';
import { TestIDs } from '../../shared/testIDs';
import { api, messageFor } from '../api/client';
import type { ScreenProps } from '../navigation/types';
import { Banner, Button, Field, Page } from '../ui/components';
import { styles } from '../ui/styles';
import { capitalise } from '../ui/labels';

const ids = TestIDs.review;

export function ReviewScreen({ navigation, route }: ScreenProps<'Review'>) {
  const [inspection, setInspection] = useState<InspectionWithOrder>();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();

  useEffect(() => {
    api.inspection(route.params.id).then(setInspection, failure => setError(messageFor(failure)));
  }, [route.params.id]);

  const decide = async (decision: () => Promise<unknown>) => {
    setError(undefined);
    try {
      await decision();
      navigation.goBack();
    } catch (failure) {
      setError(messageFor(failure));
    }
  };

  const approve = () =>
    Alert.alert('Approve inspection?', 'The work order will be closed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Approve', onPress: () => decide(() => api.approve(route.params.id)) },
    ]);

  return (
    <Page title="Review inspection" titleTestID={ids.title} onBack={navigation.goBack} backTestID={ids.back}>
      {error ? (
        <Banner tone="danger" testID={ids.error}>
          {error}
        </Banner>
      ) : null}
      {inspection ? (
        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {inspection.workOrder.turbine.code} · {inspection.workOrder.title}
            </Text>
            <Text style={styles.text} testID={ids.technician}>
              Submitted by {inspection.technician}
            </Text>
            <Text style={styles.text} testID={ids.wind}>
              Wind {inspection.data.windSpeed} m/s
            </Text>
          </View>
          <View style={styles.card}>
            {CHECKLIST.map(({ id, label }) => {
              const answer = inspection.data.checklist[id];
              return (
                <Text key={id} style={styles.text} testID={ids.check(id)}>
                  {label}:{' '}
                  {answer?.result === 'fail'
                    ? `Fail (${capitalise(answer.severity!)}) - ${answer.notes}`
                    : 'Pass'}
                </Text>
              );
            })}
          </View>
          <View style={styles.card}>
            {MEASUREMENTS.map(({ id, label, unit }) => (
              <Text key={id} style={styles.text} testID={ids.measurement(id)}>
                {label}: {inspection.data.measurements[id]} {unit}
              </Text>
            ))}
            {inspection.data.measurementNote ? (
              <Text style={styles.text} testID={ids.note}>
                Note: {inspection.data.measurementNote}
              </Text>
            ) : null}
            <Text style={styles.text} testID={ids.pins}>
              Defects marked: {inspection.data.pins.length}
            </Text>
            <Text style={styles.text} testID={ids.signature}>
              {inspection.data.signature.length ? 'Signed by the technician' : 'Not signed'}
            </Text>
          </View>
          <Button label="Approve" testID={ids.approve} onPress={approve} />
          <View style={styles.spacer} />
          <Field label="Reason for rejecting" testID={ids.reason} value={reason} onChangeText={setReason} />
          <Button
            kind="danger"
            label="Reject"
            testID={ids.reject}
            disabled={!reason.trim()}
            onPress={() => decide(() => api.reject(route.params.id, reason.trim()))}
          />
        </ScrollView>
      ) : null}
    </Page>
  );
}
