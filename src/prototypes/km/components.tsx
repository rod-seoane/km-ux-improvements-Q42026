import type { ReactNode, ComponentProps } from 'react';
import { useForm, type DefaultValues, type FieldValues, type Path, type UseFormReturn } from 'react-hook-form';
import { Button } from '@@/ui/primitives/button';
import { Badge } from '@@/ui/primitives/badge';
import { Select } from '@@/ui/primitives/select';
import { SelectContent } from '@@/ui/primitives/select';
import { SelectItem } from '@@/ui/primitives/select';
import { SelectTrigger } from '@@/ui/primitives/select';
import { SelectValue } from '@@/ui/primitives/select';
import { Form } from '@@/ui/primitives/form';
import { FormControl } from '@@/ui/primitives/form';
import { FormField } from '@@/ui/primitives/form';
import { FormItem } from '@@/ui/primitives/form';
import { FormLabel } from '@@/ui/primitives/form';
import { FormMessage } from '@@/ui/primitives/form';
import { Input } from '@@/ui/primitives/input';
import { Textarea } from '@@/ui/primitives/textarea';
import { Dialog } from '@@/ui/primitives/dialog';
import { DialogContent } from '@@/ui/primitives/dialog';
import { DialogDescription } from '@@/ui/primitives/dialog';
import { DialogHeader } from '@@/ui/primitives/dialog';
import { DialogTitle } from '@@/ui/primitives/dialog';
import { DialogFooter } from '@@/ui/primitives/dialog';

export function Choice({
  label,
  value,
  onChange,
  options,
  ...triggerProps
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
} & Pick<ComponentProps<typeof SelectTrigger>, 'id' | 'aria-describedby' | 'aria-invalid' | 'disabled'>) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger {...triggerProps} aria-label={label} className='w-auto min-w-40'>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function Status({ children }: { children: ReactNode }) {
  const text = String(children);
  return (
    <Badge
      variant={
        /failure|Rejected/.test(text)
          ? 'destructive'
          : /Awaiting|Scheduled|pending|Unknown/.test(text)
            ? 'warning'
            : 'outline'
      }
    >
      {children}
    </Badge>
  );
}
export function EditorField<T extends FieldValues>({
  form,
  name,
  label,
  multiline = false,
  disabled = false,
  required = false
}: {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  multiline?: boolean;
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      rules={required ? { validate: (value) => String(value).trim().length > 0 || `${label} is required` } : undefined}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            {multiline ? (
              <Textarea rows={12} {...field} disabled={disabled} />
            ) : (
              <Input {...field} disabled={disabled} />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
export function SimpleDialog<T extends FieldValues>({
  title,
  description,
  initial,
  fields,
  onSubmit,
  onClose,
  action = 'Save'
}: {
  title: string;
  description: string;
  initial: DefaultValues<T>;
  fields: { name: Path<T>; label: string; multiline?: boolean; required?: boolean }[];
  onSubmit: (values: T) => void;
  onClose: () => void;
  action?: string;
}) {
  const form = useForm<T>({ defaultValues: initial });
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            {fields.map((field) => (
              <EditorField key={field.name} form={form} {...field} />
            ))}
            <DialogFooter>
              <Button type='button' variant='secondary' onClick={onClose}>
                Cancel
              </Button>
              <Button type='submit'>{action}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
