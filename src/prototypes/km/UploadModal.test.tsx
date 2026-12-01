import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { PrototypeProvider } from '@@/prototypes/km/PrototypeContext';
import { UploadModal } from '@@/prototypes/km/UploadModal';
function setup() {
  localStorage.clear();
  render(
    <MemoryRouter>
      <PrototypeProvider>
        <UploadModal open initialKb='support' onClose={vi.fn()} />
      </PrototypeProvider>
    </MemoryRouter>
  );
}
describe('upload queue and recovery', () => {
  it('keeps invalid files visible and gives duplicate names a suffix', async () => {
    setup();
    fireEvent.change(screen.getByLabelText('Choose files to upload'), {
      target: {
        files: [
          new File(['a'], 'guide.txt', { type: 'text/plain' }),
          new File(['b'], 'guide.txt', { type: 'text/plain' }),
          new File(['x'], 'invalid.png', { type: 'image/png' })
        ]
      }
    });
    expect(await screen.findByText('guide (2).txt')).toBeInTheDocument();
    expect(screen.getByText('Unsupported file type. Use TXT, HTML, PDF or DOCX.')).toBeInTheDocument();
    expect(screen.getByText('2 files ready · 1 errors')).toBeInTheDocument();
  });
  it('retains failed files and lets the user retry successfully', async () => {
    setup();
    fireEvent.change(screen.getByLabelText('Choose files to upload'), {
      target: { files: [new File(['sample'], 'guide.pdf', { type: 'application/pdf' })] }
    });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Simulate a recoverable upload error' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save to Knowledge Base' }));
    expect(await screen.findByText('Network error — retry when connection is restored.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry failed files' }));
    expect(await screen.findByRole('heading', { name: 'Bulk upload completed' })).toBeInTheDocument();
    expect(screen.getByText('Uploaded · indexing status unknown')).toBeInTheDocument();
  });
});

describe('upload cancellation', () => {
  it('retains completed files when the remaining batch is cancelled', async () => {
    setup();
    fireEvent.change(screen.getByLabelText('Choose files to upload'), {
      target: {
        files: [
          new File(['a'], 'first.pdf', { type: 'application/pdf' }),
          new File(['b'], 'second.pdf', { type: 'application/pdf' })
        ]
      }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save to Knowledge Base' }));
    await screen.findByText(/1 of 2 processed/);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel upload' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel remaining uploads' }));
    expect(await screen.findByText('Upload cancelled. Completed files were retained.')).toBeInTheDocument();
    expect(screen.getByText('Uploaded', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('Cancelled', { exact: true })).toBeInTheDocument();
  });
});
