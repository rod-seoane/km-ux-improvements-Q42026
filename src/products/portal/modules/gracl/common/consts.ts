/** GRACL change-request criticality; shared by API types, forms, and display. */
export type Criticality = 'URGENT' | 'NORMAL';

export const CRITICALITY_LABELS: Record<Criticality, string> = {
  NORMAL: 'Normal',
  URGENT: 'Urgent'
};
