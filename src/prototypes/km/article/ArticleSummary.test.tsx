import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '@@/ui/primitives/tooltip';
import { ArticleSummary } from '@@/prototypes/km/article/ArticleSummary';
import { txtExample } from '@@/prototypes/km/article/txt-example';
import { meetsSummaryMinimum } from '@@/prototypes/km/article/summary';
describe('article summary minimum and states', () => {
  it('uses the approved 500-character boundary excluding outer whitespace', () => {
    expect(meetsSummaryMinimum('a'.repeat(499))).toBe(false);
    expect(meetsSummaryMinimum('a'.repeat(500))).toBe(true);
    expect(meetsSummaryMinimum(' ' + 'a'.repeat(499) + ' ')).toBe(false);
  });
  it('enables initial generation at 500 saved characters', () => {
    const article = { ...txtExample(), summary: undefined, content: 'a'.repeat(500) };
    const generate = vi.fn();
    render(
      <TooltipProvider>
        <ArticleSummary article={article} editable dirty={false} creating={false} onGenerate={generate} />
      </TooltipProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Generate Summary' }));
    expect(generate).toHaveBeenCalledOnce();
  });
  it('blocks generation for short saved content and unsaved edits', () => {
    const article = { ...txtExample(), summary: undefined, content: 'a'.repeat(499) };
    const { rerender } = render(
      <TooltipProvider>
        <ArticleSummary article={article} editable dirty={false} creating={false} onGenerate={vi.fn()} />
      </TooltipProvider>
    );
    expect(screen.getByRole('button', { name: 'Generate Summary' })).toBeDisabled();
    rerender(
      <TooltipProvider>
        <ArticleSummary article={txtExample()} editable dirty creating={false} onGenerate={vi.fn()} />
      </TooltipProvider>
    );
    expect(screen.getByRole('button', { name: 'Regenerate Summary' })).toBeDisabled();
  });
  it('collapses an existing summary without removing its metadata', () => {
    const article = txtExample();
    render(
      <TooltipProvider>
        <ArticleSummary article={article} editable dirty={false} creating={false} onGenerate={vi.fn()} />
      </TooltipProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Collapse summary' }));
    expect(screen.queryByText(article.summary!.text)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand summary' }));
    expect(screen.getByText(article.summary!.text)).toBeInTheDocument();
  });
});
