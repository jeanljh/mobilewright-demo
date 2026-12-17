import type { InspectionDraft } from '../../../shared/apiTypes';

export type UpdateDraft = (patch: Partial<InspectionDraft>) => void;

export interface StepProps {
  draft: InspectionDraft;
  update: UpdateDraft;
}
