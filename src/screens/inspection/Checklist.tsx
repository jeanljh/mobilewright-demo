import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { ChecklistAnswer, Severity } from '../../../shared/apiTypes';
import { CHECKLIST } from '../../../shared/rules';
import { TestIDs } from '../../../shared/testIDs';
import { Button, Field } from '../../ui/components';
import { capitalise } from '../../ui/labels';
import { styles } from '../../ui/styles';
import type { StepProps } from './types';

const ids = TestIDs.inspection;

export function Checklist({ draft, update }: StepProps) {
  const answer = (id: string, next: ChecklistAnswer) =>
    update({ checklist: { ...draft.checklist, [id]: next } });

  return (
    <ScrollView testID={ids.scroll} keyboardShouldPersistTaps="handled">
      {CHECKLIST.map(({ id, label }) => {
        const current = draft.checklist[id];
        return (
          <View key={id} style={styles.card}>
            <Text style={styles.cardTitle}>{label}</Text>
            <View style={styles.row}>
              {(['pass', 'fail'] as const).map(result => (
                <Button
                  key={result}
                  kind="secondary"
                  label={capitalise(result)}
                  accessibilityLabel={`${capitalise(result)}: ${label}`}
                  testID={ids[result](id)}
                  selected={current?.result === result}
                  onPress={() => answer(id, result === 'pass' ? { result } : { ...current, result })}
                />
              ))}
            </View>
            {current?.result === 'fail' ? (
              <View>
                <Text style={[styles.text, styles.muted]}>Severity</Text>
                <View style={[styles.row, styles.gapBelow]}>
                  {(['low', 'medium', 'high'] as Severity[]).map(severity => (
                    <Button
                      key={severity}
                      kind="secondary"
                      label={capitalise(severity)}
                      accessibilityLabel={`${capitalise(severity)} severity: ${label}`}
                      testID={ids.severity(id, severity)}
                      selected={current.severity === severity}
                      onPress={() => answer(id, { ...current, severity })}
                    />
                  ))}
                </View>
                <Field
                  label={`Notes: ${label}`}
                  testID={ids.notes(id)}
                  value={current.notes ?? ''}
                  onChangeText={notes => answer(id, { ...current, notes })}
                />
              </View>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}
