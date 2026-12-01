import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PrototypeProvider } from '@@/prototypes/km/PrototypeContext';
import { TagPicker } from '@@/prototypes/km/Tags';
function Harness() {
  const [tags, setTags] = useState<Record<string, string>>({ Status: 'Active' });
  return (
    <PrototypeProvider>
      <TagPicker tags={tags} onChange={setTags} />
      <output data-testid='tag-value'>{JSON.stringify(tags)}</output>
    </PrototypeProvider>
  );
}
describe('key:value tag selection', () => {
  it('groups values by key and replaces the selected value for the same key', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Add tags' }));
    expect(screen.getByRole('group', { name: 'Status' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Focus' }));
    expect(screen.getByTestId('tag-value')).toHaveTextContent('{"Status":"Focus"}');
    expect(screen.getByRole('checkbox', { name: 'Active' })).not.toBeChecked();
  });
});
