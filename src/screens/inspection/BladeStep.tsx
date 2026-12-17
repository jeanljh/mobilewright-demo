import React from 'react';
import { BladeMap } from '../../components/BladeMap';
import type { StepProps } from './types';

// Not wrapped in a ScrollView, which would take the touches away from the drawing.
export function BladeStep({ draft, update }: StepProps) {
  return <BladeMap pins={draft.pins} onChange={pins => update({ pins })} />;
}
