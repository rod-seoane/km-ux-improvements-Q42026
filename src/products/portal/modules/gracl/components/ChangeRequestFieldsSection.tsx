import React from 'react';
import { Input } from '@@/ui/primitives/input';
import { Label } from '@@/ui/primitives/label';
import { Textarea } from '@@/ui/primitives/textarea';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';
import { Select } from '@@/ui/primitives/select';
import { SelectContent } from '@@/ui/primitives/select';
import { SelectItem } from '@@/ui/primitives/select';
import { SelectTrigger } from '@@/ui/primitives/select';
import { SelectValue } from '@@/ui/primitives/select';
import { CollapsibleSection } from '@@/ui/components/CollapsibleSection';
import { InfoIcon } from '@phosphor-icons/react';

import { GraclMetadata } from '../api/change-requests';
import { CRITICALITY_LABELS, type Criticality } from '../common/consts';

interface ChangeRequestFieldsProps {
  value: GraclMetadata;
  onChange: (metadata: GraclMetadata) => void;
  idPrefix?: string;
  disabled?: boolean;
  descriptionRows?: number;
  showScheduleHelp?: boolean;
  /** Field label overrides. Default to the app-wide copy; some surfaces (e.g. DFC) use more explicit wording. */
  labels?: {
    description?: string;
    criticality?: string;
    schedule?: string;
  };
}

interface ChangeRequestFieldsSectionProps extends ChangeRequestFieldsProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Description / Criticality / Schedule inputs producing {@link GraclMetadata}, without any surrounding chrome. */
export const ChangeRequestFields: React.FC<ChangeRequestFieldsProps> = ({
  value,
  onChange,
  idPrefix = 'cr',
  disabled = false,
  descriptionRows = 3,
  showScheduleHelp = true,
  labels
}) => {
  const descriptionLabel = labels?.description ?? 'Description (Optional)';
  const criticalityLabel = labels?.criticality ?? 'Criticality';
  const scheduleLabel = labels?.schedule ?? 'Schedule For (Optional)';
  // Use the offset at the scheduled date, not today's — otherwise a date across a DST boundary
  // displays an hour off from what the datetime-local input parses it back as.
  const scheduleDatestampString = value.scheduleDatestamp
    ? new Date(value.scheduleDatestamp - new Date(value.scheduleDatestamp).getTimezoneOffset() * 60_000)
        .toISOString()
        .slice(0, 16)
    : '';

  return (
    <div className='space-y-4'>
      <div className='space-y-2'>
        <div className='flex items-center gap-1.5'>
          <Label htmlFor={`${idPrefix}-description`}>{descriptionLabel}</Label>
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                role='button'
                tabIndex={0}
                className='inline-flex text-muted-foreground cursor-help p-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
                aria-label='Description help'
              >
                <InfoIcon className='size-4' />
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p className='max-w-xs text-sm text-muted-foreground'>
                Displayed alongside the change request, scheduled change, or audit log entry for this change.
              </p>
            </TooltipContent>
          </Tooltip>
        </div>
        {descriptionRows === 1 ? (
          <Input
            id={`${idPrefix}-description`}
            placeholder='Enter description'
            value={value.description ?? ''}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, description: e.target.value })}
          />
        ) : (
          <Textarea
            id={`${idPrefix}-description`}
            placeholder='Enter description...'
            value={value.description ?? ''}
            onChange={(e) => onChange({ ...value, description: e.target.value })}
            disabled={disabled}
            rows={descriptionRows}
            className='resize-none'
          />
        )}
      </div>

      <div className='space-y-2'>
        <div className='flex items-center gap-1.5'>
          <Label htmlFor={`${idPrefix}-criticality`}>{criticalityLabel}</Label>
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                role='button'
                tabIndex={0}
                className='inline-flex text-muted-foreground cursor-help p-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
                aria-label='Criticality help'
              >
                <InfoIcon className='size-4' />
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p className='max-w-xs font-medium'>Normal:</p>
              <p className='max-w-xs text-sm text-muted-foreground'>
                No immediate business impact; can be addressed in normal workflow.
              </p>
              <p className='max-w-xs font-medium mt-2'>Urgent:</p>
              <p className='max-w-xs text-sm text-muted-foreground'>
                Critical business need or outage-related that requires immediate attention.
              </p>
            </TooltipContent>
          </Tooltip>
        </div>
        <Select
          disabled={disabled}
          value={value.criticality ?? 'NORMAL'}
          onValueChange={(val) => onChange({ ...value, criticality: val as Criticality })}
        >
          <SelectTrigger id={`${idPrefix}-criticality`}>
            <SelectValue placeholder='Select criticality' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='NORMAL'>{CRITICALITY_LABELS.NORMAL}</SelectItem>
            <SelectItem value='URGENT'>{CRITICALITY_LABELS.URGENT}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className='space-y-2'>
        <div className='flex items-center gap-1.5'>
          <Label htmlFor={`${idPrefix}-scheduleDatestamp`}>{scheduleLabel}</Label>
          {showScheduleHelp && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  role='button'
                  tabIndex={0}
                  className='inline-flex text-muted-foreground cursor-help p-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
                  aria-label='Schedule For help'
                >
                  <InfoIcon className='size-4' />
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p className='max-w-xs text-sm text-muted-foreground'>
                  Schedule this change to be executed at a future date and time. Leave empty to execute immediately.
                </p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        <Input
          id={`${idPrefix}-scheduleDatestamp`}
          disabled={disabled}
          type='datetime-local'
          value={scheduleDatestampString}
          onChange={(e) =>
            onChange({
              ...value,
              scheduleDatestamp: e.target.value ? new Date(e.target.value).getTime() : undefined
            })
          }
        />
      </div>
    </div>
  );
};

/** Collapsible Description / Criticality / Schedule fields producing {@link GraclMetadata}. Embed in any form or confirmation dialog. */
export const ChangeRequestFieldsSection: React.FC<ChangeRequestFieldsSectionProps> = ({
  value,
  onChange,
  open,
  onOpenChange,
  idPrefix = 'cr',
  labels,
  disabled,
  descriptionRows,
  showScheduleHelp
}) => (
  <CollapsibleSection label='Change Request Details' open={open} onOpenChange={onOpenChange}>
    <ChangeRequestFields
      value={value}
      onChange={onChange}
      idPrefix={idPrefix}
      labels={labels}
      disabled={disabled}
      descriptionRows={descriptionRows}
      showScheduleHelp={showScheduleHelp}
    />
  </CollapsibleSection>
);
