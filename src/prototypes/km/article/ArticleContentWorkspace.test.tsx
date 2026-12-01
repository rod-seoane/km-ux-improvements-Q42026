import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
vi.mock('@@/prototypes/km/article/PdfPreview', () => ({ PdfPreview: () => <div>Document preview</div> }));
vi.mock('@@/modules/portal/knowledge-management/components/shared/MarkdownContentEditor', () => ({
  default: () => <div>Text editor</div>
}));
import { ArticleContentWorkspace } from '@@/prototypes/km/article/ArticleContentWorkspace';
import { pdfExample } from '@@/prototypes/km/article/pdf-example';
describe('article content upload', () => {
  it('keeps rejected files in the upload state and returns accepted files to edit', async () => {
    const onFile = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(
      <ArticleContentWorkspace
        article={pdfExample()}
        content='Text'
        onContentChange={vi.fn()}
        files={{}}
        replacement={null}
        editable
        onFile={onFile}
        onRemove={vi.fn()}
      />
    );
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Upload File' }), { button: 0, ctrlKey: false });
    const input = screen.getByLabelText('Replace document file');
    fireEvent.change(input, { target: { files: [new File(['bad'], 'bad.pdf', { type: 'application/pdf' })] } });
    await waitFor(() => expect(onFile).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('tab', { name: 'Upload File' })).toHaveAttribute('data-state', 'active');
    fireEvent.change(input, { target: { files: [new File(['%PDF-1.7'], 'valid.pdf', { type: 'application/pdf' })] } });
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'Edit Content' })).toHaveAttribute('data-state', 'active')
    );
  });
});
