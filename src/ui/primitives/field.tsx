'use client';

import React, { useMemo } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { InfoIcon } from '@phosphor-icons/react';

import { Separator } from '@@/ui/primitives/separator';
import { cn } from '../../lib/utils';
import { Label } from '@@/ui/primitives/label';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';

function FieldSet({ className, ...props }: React.ComponentProps<'fieldset'>) {
  return (
    <fieldset
      data-slot='field-set'
      className={cn(
        'flex flex-col gap-6',
        'has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
        className
      )}
      {...props}
    />
  );
}

function FieldLegend({
  className,
  variant = 'legend',
  ...props
}: React.ComponentProps<'legend'> & { variant?: 'legend' | 'label' }) {
  return (
    <legend
      data-slot='field-legend'
      data-variant={variant}
      className={cn('mb-3 font-medium', 'data-[variant=legend]:text-base', 'data-[variant=label]:text-sm', className)}
      {...props}
    />
  );
}

function FieldGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='field-group'
      className={cn(
        'group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 [&>[data-slot=field-group]]:gap-4',
        className
      )}
      {...props}
    />
  );
}

const fieldVariants = cva('group/field flex w-full gap-3 data-[invalid=true]:text-destructive', {
  variants: {
    orientation: {
      vertical: ['flex-col'],
      horizontal: [
        'flex-row items-center',
        'has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px'
      ],
      responsive: [
        'flex-col @md/field-group:flex-row @md/field-group:items-center',
        '@md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px'
      ]
    },
    labelBehaviour: {
      expand: [],
      collapse: []
    }
  },
  compoundVariants: [
    {
      orientation: 'horizontal',
      labelBehaviour: 'expand',
      class: '[&>[data-slot=field-label]]:flex-auto'
    },
    {
      orientation: 'horizontal',
      labelBehaviour: 'collapse',
      class:
        'gap-2 [&>[data-slot=field-label]]:w-fit [&>[data-slot=field-label]]:shrink-0 [&>[data-slot=field-control]]:flex-1 [&>[data-slot=field-control]]:min-w-0'
    },
    {
      orientation: 'responsive',
      labelBehaviour: 'expand',
      class: '@md/field-group:[&>[data-slot=field-label]]:flex-auto'
    },
    {
      orientation: 'responsive',
      labelBehaviour: 'collapse',
      class:
        '@md/field-group:gap-2 @md/field-group:[&>[data-slot=field-label]]:w-fit @md/field-group:[&>[data-slot=field-label]]:shrink-0 @md/field-group:[&>[data-slot=field-control]]:flex-1 @md/field-group:[&>[data-slot=field-control]]:min-w-0'
    }
  ],
  defaultVariants: {
    orientation: 'vertical',
    labelBehaviour: 'expand'
  }
});

/**
 * Wraps a single form control with its label, description, and error message.
 *
 * Set `data-invalid` (boolean) on the Field when validation fails — descendant
 * error styling (text-destructive on text/icons, the visibility of `FieldError`)
 * cascades from this attribute via Tailwind selectors.
 *
 * Use `orientation='horizontal'` for inline layouts (switches, single-line
 * checkboxes) and `orientation='responsive'` to stack on small viewports and
 * inline at `@md` and up.
 *
 * `labelBehaviour` decides which side flexes under `horizontal`/`responsive`
 * orientation: `'expand'` (default) grows the label — the switch/checkbox
 * pattern; `'collapse'` keeps the label compact and flexes whichever child is
 * wrapped in `FieldControl` instead — the Label Left pattern. Has no effect
 * under `vertical` orientation.
 */
function Field({
  className,
  orientation = 'vertical',
  labelBehaviour = 'expand',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role='group'
      data-slot='field'
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation, labelBehaviour }), className)}
      {...props}
    />
  );
}

/**
 * Marks the child within a `Field` that should flex to fill the row under
 * `labelBehaviour='collapse'` (e.g. Label Left layouts). `Field` targets this
 * slot via a child-combinator selector — without it, `Field` has no reliable
 * way to tell the actual control apart from siblings like `FieldDescription`
 * or `FieldError`.
 */
function FieldControl({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot='field-control' className={cn(className)} {...props} />;
}

/**
 * Wraps label + description when they sit *alongside* a control (checkbox,
 * switch, radio). Keeps the text stack tight while the control floats to the
 * side. Pair with `<Field orientation='horizontal'>`.
 */
function FieldContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='field-content'
      className={cn('group/field-content flex flex-1 flex-col gap-1.5 leading-snug', className)}
      {...props}
    />
  );
}

/**
 * Primary label for a control. Renders a Radix `<label>`; pair with the
 * control's `id` via `htmlFor` (or rely on `FormControl` to wire it up
 * automatically inside `<FormItem>`).
 *
 * The `required` prop is **visual only** — it renders a grey `*` in the left
 * gutter so the label text stays flush with the control below. To enforce
 * required behaviour for assistive tech and the browser, also set `required`
 * on the underlying input.
 *
 * The `tooltip` prop, when set, renders an info-icon button to the right of
 * the label that shows the string on hover/focus.
 */
const FIELD_LABEL_SIZE_STYLES: Record<'default' | 'compact', string> = {
  default: 'leading-5',
  compact: 'text-xs leading-4 tracking-normal'
};

function FieldLabel({
  className,
  children,
  required,
  tooltip,
  size = 'default',
  ...props
}: React.ComponentProps<typeof Label> & {
  required?: boolean;
  tooltip?: string;
  size?: 'default' | 'compact';
}) {
  return (
    <Label
      data-slot='field-label'
      className={cn(
        'group/field-label peer/field-label relative flex w-fit items-center gap-2 group-data-[disabled=true]/field:opacity-50',
        'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border [&>*]:data-[slot=field]:p-4',
        'has-data-[state=checked]:bg-primary/5 has-data-[state=checked]:border-primary dark:has-data-[state=checked]:bg-primary/10',
        FIELD_LABEL_SIZE_STYLES[size],
        className
      )}
      {...props}
    >
      {required && (
        <span aria-hidden='true' className='absolute right-full pr-1 text-base text-neutral-500'>
          *
        </span>
      )}
      {children}
      {tooltip && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type='button'
              aria-label='More information'
              className='text-muted-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none'
            >
              <InfoIcon className='size-4' aria-hidden='true' />
            </button>
          </TooltipTrigger>
          <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
      )}
    </Label>
  );
}

/**
 * Title for a field that doesn't make sense to associate with a single
 * `<label htmlFor>` — for example, a switch row whose description sits next
 * to the control. Renders a `<div>` styled like a label, not a `<label>`.
 */
function FieldTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='field-label'
      className={cn(
        'flex w-fit items-center gap-2 text-sm leading-snug font-medium group-data-[disabled=true]/field:opacity-50',
        className
      )}
      {...props}
    />
  );
}

function FieldDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot='field-description'
      className={cn(
        'text-muted-foreground text-sm leading-normal font-normal group-has-[[data-orientation=horizontal]]/field:text-balance',
        'last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5',
        '[&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4',
        className
      )}
      {...props}
    />
  );
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  children?: React.ReactNode;
}) {
  return (
    <div
      data-slot='field-separator'
      data-content={!!children}
      className={cn('relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2', className)}
      {...props}
    >
      <Separator className='absolute inset-0 top-1/2' />
      {children && (
        <span
          className='bg-background text-muted-foreground relative mx-auto block w-fit px-2'
          data-slot='field-separator-content'
        >
          {children}
        </span>
      )}
    </div>
  );
}

/**
 * Validation message container. Pass either `children` (single string or node)
 * or an `errors` array — duplicate messages are de-duped, multiple unique
 * errors render as a bullet list. Renders nothing when there's no content,
 * so it's safe to leave in the JSX unconditionally.
 */
function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<'div'> & {
  errors?: Array<{ message?: string } | undefined>;
}) {
  const content = useMemo(() => {
    if (children) {
      return children;
    }

    if (!errors?.length) {
      return null;
    }

    const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()];

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message;
    }

    return (
      <ul className='ml-4 flex list-disc flex-col gap-1'>
        {uniqueErrors.map((error, index) => error?.message && <li key={index}>{error.message}</li>)}
      </ul>
    );
  }, [children, errors]);

  if (!content) {
    return null;
  }

  return (
    <div
      role='alert'
      data-slot='field-error'
      className={cn('text-destructive text-sm font-normal', className)}
      {...props}
    >
      {content}
    </div>
  );
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldControl,
  FieldTitle
};
