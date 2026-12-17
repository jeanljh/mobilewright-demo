import React, { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';
import { isSigned, isStepComplete, STEPS } from '../../../shared/rules';
import { TestIDs } from '../../../shared/testIDs';
import type { ScreenProps } from '../../navigation/types';
import { useDrafts } from '../../store/drafts';
import { useOrders } from '../../store/orders';
import { newClientId, useQueue } from '../../store/queue';
import { Button, Page } from '../../ui/components';
import { styles } from '../../ui/styles';
import { BladeStep } from './BladeStep';
import { Checklist } from './Checklist';
import { Conditions } from './Conditions';
import { Measurements } from './Measurements';
import { SignOff } from './SignOff';
import type { UpdateDraft } from './types';

const ids = TestIDs.inspection;

const steps = [Conditions, Checklist, Measurements, BladeStep, SignOff];

export function InspectionScreen({ navigation, route }: ScreenProps<'Inspection'>) {
  const { id } = route.params;
  const order = useOrders(state => state.orders.find(o => o.id === id));
  const saved = useDrafts(state => state.drafts[id]);
  const { start, update, discard } = useDrafts();
  // Keeps the effect below from starting a new draft while this screen closes.
  const submitted = useRef(false);

  useEffect(() => {
    if (order && !saved && !submitted.current) {
      start(order);
    }
  }, [order, saved, start]);

  if (!order || !saved) {
    return <Page title="Inspection">{null}</Page>;
  }

  const { draft, baseVersion } = saved;
  const Step = steps[draft.step];
  const last = draft.step === STEPS.length - 1;
  const change: UpdateDraft = patch => update(id, patch);

  const submit = () => {
    const { step: _step, ...data } = draft;
    submitted.current = true;
    const queue = useQueue.getState();
    queue.add(
      { clientId: newClientId(), workOrderId: id, baseVersion, data },
      `${order.turbine.code} · ${order.title}`,
    );
    navigation.replace('SyncQueue');
    discard(id);
    queue.syncAll();
  };

  return (
    <Page
      title={`${order.turbine.code} inspection`}
      titleTestID={ids.title}
      actions={<Button kind="link" label="Close" testID={ids.close} onPress={navigation.goBack} />}
      footer={
        <>
          <Button
            kind="secondary"
            label="Previous"
            testID={ids.back}
            disabled={draft.step === 0}
            onPress={() => change({ step: draft.step - 1 })}
          />
          {last ? (
            <Button
              label="Submit inspection"
              testID={ids.submit}
              disabled={!isSigned(draft)}
              onPress={submit}
            />
          ) : (
            <Button
              label="Next"
              testID={ids.next}
              disabled={!isStepComplete(draft, draft.step)}
              onPress={() => change({ step: draft.step + 1 })}
            />
          )}
        </>
      }>
      <Text style={[styles.text, styles.muted]} testID={ids.step}>
        Step {draft.step + 1} of {STEPS.length}: {STEPS[draft.step]}
      </Text>
      <View style={styles.fill}>
        <Step draft={draft} update={change} />
      </View>
    </Page>
  );
}
