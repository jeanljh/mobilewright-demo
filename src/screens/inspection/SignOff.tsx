import React from 'react';
import { Text, View } from 'react-native';
import { isSigned } from '../../../shared/rules';
import { TestIDs } from '../../../shared/testIDs';
import { SignaturePad } from '../../components/SignaturePad';
import { Button } from '../../ui/components';
import { styles } from '../../ui/styles';
import type { StepProps } from './types';

const ids = TestIDs.inspection;

export function SignOff({ draft, update }: StepProps) {
  return (
    <View>
      <Text style={styles.text}>Sign to confirm the inspection was done as recorded.</Text>
      <SignaturePad strokes={draft.signature} onChange={signature => update({ signature })} />
      <View style={[styles.row, styles.between]}>
        <Text style={styles.text} testID={ids.signatureStatus}>
          {isSigned(draft) ? 'Signed' : 'Not signed'}
        </Text>
        <Button
          kind="link"
          label="Clear"
          testID={ids.clearSignature}
          onPress={() => update({ signature: [] })}
        />
      </View>
    </View>
  );
}
