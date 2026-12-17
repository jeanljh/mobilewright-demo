import React from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { isTooWindy, WIND_LIMIT_MS } from '../../../shared/rules';
import { TestIDs } from '../../../shared/testIDs';
import { Banner, Field } from '../../ui/components';
import { styles } from '../../ui/styles';
import type { StepProps } from './types';

const ids = TestIDs.inspection;

export function Conditions({ draft, update }: StepProps) {
  return (
    <ScrollView keyboardShouldPersistTaps="handled">
      <Field
        label="Wind speed (m/s)"
        testID={ids.windSpeed}
        value={draft.windSpeed}
        onChangeText={windSpeed => update({ windSpeed })}
        keyboardType="decimal-pad"
      />
      {isTooWindy(draft.windSpeed) ? (
        <Banner tone="danger" testID={ids.windLockout}>
          {`Too windy for rotor work. The limit is ${WIND_LIMIT_MS} m/s.`}
        </Banner>
      ) : null}
      <View style={[styles.row, styles.between]}>
        <Text style={styles.text}>Rotor is locked</Text>
        <Switch
          testID={ids.rotorLocked}
          accessibilityLabel="Rotor is locked"
          value={draft.rotorLocked}
          onValueChange={rotorLocked => update({ rotorLocked })}
        />
      </View>
    </ScrollView>
  );
}
