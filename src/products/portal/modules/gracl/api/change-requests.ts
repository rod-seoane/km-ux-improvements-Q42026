import type { Criticality } from '@@/products/portal/modules/gracl/common/consts';
/** Local change-request metadata only; this prototype has no API client. */
export interface GraclMetadata {
  description?: string;
  scheduleDatestamp?: number;
  criticality?: Criticality;
}
