import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ArticleDashboard, articleInventory } from '@@/prototypes/km/library/ArticleDashboard';
import { seed, type Article } from '@@/prototypes/km/model';
describe('knowledge base overview', () => {
  it('includes recorded binary sizes and flags unknown history across format changes', () => {
    const article: Article = {
      ...seed().articles[0],
      size: 10,
      versions: [
        { revision: 1, date: '', content: 'old', format: 'TXT' },
        { revision: 2, date: '', content: 'binary', format: 'PDF', size: 20 },
        { revision: 3, date: '', content: 'unknown', format: 'PDF' },
        { revision: 4, date: '', content: 'current', format: 'TXT' }
      ]
    };
    expect(articleInventory([article])).toEqual({ bytes: 33, files: 4, unknownHistory: true });
  });
  it('shows global capacity and a real attention count with a sync-activity link', () => {
    const data = seed();
    render(
      <MemoryRouter>
        <ArticleDashboard {...data} variant='knowledge-bases' />
      </MemoryRouter>
    );
    const overview = screen.getByRole('region', { name: 'Knowledge base overview' });
    expect(within(overview).getByText('4 of 10 slots used')).toBeInTheDocument();
    expect(within(overview).getByText(/3 knowledge bases have pending requests/)).toBeInTheDocument();
    expect(within(overview).getByRole('link', { name: 'View Sync Activity' })).toHaveAttribute(
      'href',
      '/km-prototype.html/activity'
    );
    expect(within(overview).queryByText('Sync to Connect')).not.toBeInTheDocument();
  });
});
