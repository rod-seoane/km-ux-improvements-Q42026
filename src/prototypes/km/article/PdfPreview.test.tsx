import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
vi.mock('@@/prototypes/km/article/sample-pdf-document', () => ({ buildSamplePdf: () => new Promise(() => {}) }));
import { PdfPreview } from '@@/prototypes/km/article/PdfPreview';
describe('PDF preview', () => {
  it('changes the visible sample page and clamps page controls', () => {
    render(<PdfPreview sample name='Example' content={'First page\n\nSecond page'} />);
    expect(screen.getByRole('button', { name: 'Previous PDF page' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Next PDF page' }));
    expect(screen.getByRole('article', { name: 'PDF page 2 content' })).toHaveTextContent('Second page');
    expect(screen.getByRole('button', { name: 'Next PDF page' })).toBeDisabled();
  });
  it('provides a recovery message when a stored binary is unavailable', () => {
    render(<PdfPreview name='Example' content='Unavailable binary' />);
    expect(screen.getByText(/original PDF is unavailable/)).toBeInTheDocument();
    expect(screen.queryByTitle('PDF article preview')).not.toBeInTheDocument();
  });
});
