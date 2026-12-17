import React from 'react';
import { ScrollView } from 'react-native';
import { isOutOfLimits, limitProblem, MEASUREMENTS } from '../../../shared/rules';
import { TestIDs } from '../../../shared/testIDs';
import { Field } from '../../ui/components';
import type { StepProps } from './types';

const ids = TestIDs.inspection;

export function Measurements({ draft, update }: StepProps) {
  return (
    <ScrollView testID={ids.scroll} keyboardShouldPersistTaps="handled">
      {MEASUREMENTS.map(measurement => {
        const value = draft.measurements[measurement.id] ?? '';
        return (
          <Field
            key={measurement.id}
            label={`${measurement.label} (${measurement.unit})`}
            testID={ids.measurement(measurement.id)}
            value={value}
            onChangeText={text => update({ measurements: { ...draft.measurements, [measurement.id]: text } })}
            keyboardType="numbers-and-punctuation"
            error={limitProblem(measurement, value)}
            errorTestID={ids.measurementError(measurement.id)}
          />
        );
      })}
      {isOutOfLimits(draft) ? (
        <Field
          label="Explain the out-of-limit reading"
          testID={ids.measurementNote}
          value={draft.measurementNote}
          onChangeText={measurementNote => update({ measurementNote })}
        />
      ) : null}
    </ScrollView>
  );
}
