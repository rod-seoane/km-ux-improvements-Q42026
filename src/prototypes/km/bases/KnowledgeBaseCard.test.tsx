import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PrototypeProvider } from '@@/prototypes/km/PrototypeContext';
import { KnowledgeBaseCard } from '@@/prototypes/km/bases/KnowledgeBaseCard';
import { baseInventory, baseStatus } from '@@/prototypes/km/bases/utils';
import { seed, timestamp } from '@@/prototypes/km/model';

describe('knowledge base cards', () => {
  it('uses current inventory and modified date rather than synchronization date', () => {
    const data = seed();
    const base = data.bases[0];
    data.articles
      .filter((article) => article.kbId === base.id)
      .forEach((article) => {
        article.updated = '2026-11-24T10:00:00Z';
      });
    const inventory = baseInventory(data, base);
    render(
      <MemoryRouter>
        <PrototypeProvider>
          <KnowledgeBaseCard base={base} data={data} />
        </PrototypeProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('link', { name: base.name })).toHaveAttribute(
      'href',
      `/km-prototype.html/knowledge-bases/${base.id}`
    );
    expect(screen.getByText(new RegExp(`${inventory.count} Articles`))).toBeInTheDocument();
    expect(screen.getByText(timestamp(inventory.updated).split(',')[0])).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Remove/ })).not.toBeInTheDocument();
  });
  it('exposes synchronization history separately from card updated date', async () => {
    const data = seed();
    render(
      <MemoryRouter>
        <PrototypeProvider>
          <KnowledgeBaseCard base={data.bases[0]} data={data} />
        </PrototypeProvider>
      </MemoryRouter>
    );
    await userEvent.click(screen.getByRole('button', { name: /View sync status/ }));
    expect(screen.getByText(`Last successful sync: ${timestamp(data.bases[0].lastSync)}`)).toBeInTheDocument();
    expect(screen.getByText(/Latest attempt:/)).toBeInTheDocument();
  });
  it('retains failures, pending requests and distinct never-synced status', () => {
    const data = seed();
    const base = data.bases.find((item) => item.id === 'escalation')!;
    render(
      <MemoryRouter>
        <PrototypeProvider>
          <KnowledgeBaseCard base={base} data={data} />
        </PrototypeProvider>
      </MemoryRouter>
    );
    expect(screen.getByText('Partial failure')).toBeInTheDocument();
    expect(screen.getByText('1 pending change request(s)')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View failure details' })).toHaveAttribute(
      'href',
      expect.stringContaining('/activity?kb=escalation&job=')
    );
    expect(baseStatus(data, data.bases.find((item) => item.id === 'product')!)).toBe('Never synced');
    expect(baseStatus(data, data.bases.find((item) => item.id === 'billing')!)).toBe('No recorded attempt');
  });
  it('uses creation date and empty inventory when there are no articles', () => {
    const data = seed();
    expect(baseInventory({ ...data, articles: [] }, data.bases[0])).toEqual({
      count: 0,
      bytes: 0,
      updated: data.bases[0].created
    });
  });
});
