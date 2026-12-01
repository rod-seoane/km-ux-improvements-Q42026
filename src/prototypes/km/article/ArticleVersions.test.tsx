import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ArticleVersionHistory, ArticleVersionCompare } from '@@/prototypes/km/article/ArticleVersions';
import { pdfExample } from '@@/prototypes/km/article/pdf-example';
describe('article version controls', () => {
  it('shows current without inventing last-synced revision metadata', () => {
    const onView = vi.fn();
    render(<ArticleVersionHistory article={pdfExample()} onView={onView} />);
    expect(screen.getByText('Current')).toBeInTheDocument();
    expect(screen.queryByText('Last synced')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'View version 1' }));
    expect(onView).toHaveBeenCalledWith(expect.objectContaining({ revision: 1 }));
  });
  it('explains unavailable binary extraction rather than comparing file placeholders', () => {
    const article = pdfExample();
    article.versions = article.versions.map((v) => ({ ...v, samplePdf: false }));
    render(<ArticleVersionCompare article={article} />);
    expect(screen.getByText(/Extracted text is unavailable/)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
