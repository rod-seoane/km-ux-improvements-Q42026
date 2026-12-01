import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';

// jsdom doesn't measure layout, so the real virtualizer reports zero visible items
// and never triggers the synthetic loader row. Stub it to render up to ~10 items
// so virtualization-branch assertions and the load-more trigger remain testable.
vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count, estimateSize }: { count: number; estimateSize: (i: number) => number }) => {
    const size = estimateSize(0);
    const visibleCount = Math.min(count, 10);
    const items = Array.from({ length: visibleCount }, (_, i) => ({
      index: i,
      key: i,
      start: i * size,
      end: (i + 1) * size,
      size,
      lane: 0
    }));
    return {
      getVirtualItems: () => items,
      getTotalSize: () => count * size
    };
  }
}));

import { DataTable, type ColumnDef, type TableInstance } from './index';

type Row = { id: string; name: string };

const rows: Row[] = [
  { id: '1', name: 'Ada' },
  { id: '2', name: 'Grace' }
];

const columns: ColumnDef<Row>[] = [{ accessorKey: 'name', header: 'Name' }];

describe('DataTable — minimum render', () => {
  it('renders one row per data item with the column header', () => {
    render(<DataTable data={rows} columns={columns} />);

    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Ada' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Grace' })).toBeInTheDocument();
  });
});

describe('DataTable — sorting', () => {
  it('sorts ascending on first header click', () => {
    render(
      <DataTable
        data={[
          { id: '1', name: 'B' },
          { id: '2', name: 'A' }
        ]}
        columns={columns}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /name/i }));
    const cells = screen.getAllByRole('cell');
    expect(cells[0]).toHaveTextContent('A');
    expect(cells[1]).toHaveTextContent('B');
  });

  it('cycles asc → desc → none on repeated clicks', () => {
    render(
      <DataTable
        data={[
          { id: '1', name: 'B' },
          { id: '2', name: 'A' }
        ]}
        columns={columns}
      />
    );
    const header = screen.getByRole('button', { name: /name/i });

    fireEvent.click(header); // asc
    expect(screen.getAllByRole('cell')[0]).toHaveTextContent('A');
    fireEvent.click(header); // desc
    expect(screen.getAllByRole('cell')[0]).toHaveTextContent('B');
    fireEvent.click(header); // back to none — original order
    expect(screen.getAllByRole('cell')[0]).toHaveTextContent('B');
  });

  it('does not make a column with enableSorting:false clickable', () => {
    render(
      <DataTable
        data={[{ id: '1', name: 'A' }]}
        columns={[{ accessorKey: 'name', header: 'Name', enableSorting: false }]}
      />
    );
    expect(screen.queryByRole('button', { name: /name/i })).not.toBeInTheDocument();
  });
});

describe('DataTable — searchable', () => {
  it('renders a search input when searchable is true', () => {
    render(<DataTable data={rows} columns={columns} searchable />);
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('filters rows by the search term (controlled)', () => {
    render(<DataTable data={rows} columns={columns} searchTerm='grace' />);
    expect(screen.queryByRole('cell', { name: 'Ada' })).not.toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Grace' })).toBeInTheDocument();
  });
});

describe('DataTable — column visibility', () => {
  it('renders a visibility toggle when columnVisibility is true', () => {
    render(<DataTable data={rows} columns={columns} columnVisibility />);
    expect(screen.getByRole('button', { name: /columns/i })).toBeInTheDocument();
  });

  it('hides a column when meta.defaultHidden is true', () => {
    render(
      <DataTable
        data={[{ id: '1', name: 'Ada', secret: 'x' }]}
        columns={[
          { accessorKey: 'name', header: 'Name' },
          { accessorKey: 'secret', header: 'Secret', meta: { defaultHidden: true } }
        ]}
      />
    );
    expect(screen.queryByRole('columnheader', { name: 'Secret' })).not.toBeInTheDocument();
  });

  it('respects controlled visibility prop', () => {
    render(
      <DataTable
        data={[{ id: '1', name: 'Ada', secret: 'x' }]}
        columns={[
          { accessorKey: 'name', header: 'Name' },
          { accessorKey: 'secret', header: 'Secret' }
        ]}
        visibility={{ secret: false }}
      />
    );
    expect(screen.queryByRole('columnheader', { name: 'Secret' })).not.toBeInTheDocument();
  });
});

describe('DataTable — column filters', () => {
  it('filters rows by per-column filters when controlled', () => {
    render(
      <DataTable
        data={[
          { id: '1', name: 'Ada', status: 'online' },
          { id: '2', name: 'Grace', status: 'offline' }
        ]}
        columns={[
          { accessorKey: 'name', header: 'Name' },
          { accessorKey: 'status', header: 'Status', filterFn: 'equals' }
        ]}
        columnFilters={[{ id: 'status', value: 'online' }]}
      />
    );
    expect(screen.getByRole('cell', { name: 'Ada' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'Grace' })).not.toBeInTheDocument();
  });
});

describe('DataTable — selection', () => {
  it('renders a checkbox column when selectable is true', () => {
    render(<DataTable data={rows} columns={columns} selectable />);
    expect(screen.getAllByRole('checkbox')).toHaveLength(rows.length + 1); // header + per row
  });

  it('toggles selection in controlled mode', () => {
    const onChange = vi.fn();
    render(<DataTable data={rows} columns={columns} selectable selection={{}} onSelectionChange={onChange} />);
    fireEvent.click(screen.getAllByRole('checkbox')[1]);
    expect(onChange).toHaveBeenCalledWith({ '1': true });
  });

  it('disables a row checkbox when canSelectRow returns false', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        selectable
        selectionOptions={{ canSelectRow: (row) => row.id !== '1' }}
      />
    );
    expect(screen.getAllByRole('checkbox')[1]).toBeDisabled();
  });

  it('select-all skips rows that canSelectRow disallows', () => {
    const onChange = vi.fn();
    render(
      <DataTable
        data={rows}
        columns={columns}
        selectable
        selection={{}}
        onSelectionChange={onChange}
        selectionOptions={{ canSelectRow: (row) => row.id !== '1' }}
      />
    );
    // Click the header (first) checkbox.
    fireEvent.click(screen.getAllByRole('checkbox')[0]);
    // Only the row whose id passes the predicate should end up selected.
    expect(onChange).toHaveBeenLastCalledWith({ '2': true });
  });

  it('marks selected rows with data-state="selected"', () => {
    render(<DataTable data={rows} columns={columns} selectable selection={{ '1': true }} />);
    const dataRows = screen.getAllByRole('row').slice(1); // skip header
    expect(dataRows[0]).toHaveAttribute('data-state', 'selected');
    expect(dataRows[1]).not.toHaveAttribute('data-state');
  });

  it('select-all emits every row id in one update (regression)', () => {
    // Regression for the stale-closure bug where each row's `toggleSelected` call
    // resolved its TanStack updater against the same captured `selection` from
    // closure — so onSelectionChange ended up firing N times with single-row
    // maps that overwrote each other, leaving only one row selected.
    const onChange = vi.fn();
    const manyRows: Row[] = Array.from({ length: 6 }, (_, i) => ({ id: String(i + 1), name: `Row ${i + 1}` }));
    render(<DataTable data={manyRows} columns={columns} selectable selection={{}} onSelectionChange={onChange} />);
    fireEvent.click(screen.getAllByRole('checkbox')[0]);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ '1': true, '2': true, '3': true, '4': true, '5': true, '6': true });
  });
});

describe('DataTable — column alignment', () => {
  it('applies text-right to a column flagged with meta.align right', () => {
    render(
      <DataTable
        data={[{ id: '1', name: 'Ada', age: 36 }]}
        columns={[
          { accessorKey: 'name', header: 'Name' },
          { accessorKey: 'age', header: 'Age', meta: { align: 'right' } }
        ]}
      />
    );
    const ageCell = screen.getByRole('cell', { name: '36' });
    expect(ageCell.className).toMatch(/text-right/);
    const nameCell = screen.getByRole('cell', { name: 'Ada' });
    expect(nameCell.className).not.toMatch(/text-right/);
  });
});

describe('DataTable — striped', () => {
  it('applies a zebra background to odd-index rows when striped is true', () => {
    render(<DataTable data={rows} columns={columns} striped />);
    const dataRows = screen.getAllByRole('row').slice(1);
    // Match bare bg-neutral-50 (not hover:bg-neutral-50 which all rows now carry)
    expect(dataRows[0].className).not.toMatch(/(^| )bg-neutral-50( |$)/);
    expect(dataRows[1].className).toMatch(/(^| )bg-neutral-50( |$)/);
  });

  it('applies zebra background by default (striped defaults to true)', () => {
    render(<DataTable data={rows} columns={columns} />);
    const dataRows = screen.getAllByRole('row').slice(1);
    expect(dataRows[0].className).not.toMatch(/(^| )bg-neutral-50( |$)/);
    expect(dataRows[1].className).toMatch(/(^| )bg-neutral-50( |$)/);
  });

  it('does not apply zebra when striped is explicitly false', () => {
    render(<DataTable data={rows} columns={columns} striped={false} />);
    const dataRows = screen.getAllByRole('row').slice(1);
    for (const row of dataRows) {
      expect(row.className).not.toMatch(/(^| )bg-neutral-50( |$)/);
    }
  });
});

describe('DataTable — scroll container', () => {
  it('outer container has h-full class by default', () => {
    const { container } = render(<DataTable data={rows} columns={columns} />);
    expect(container.firstChild).toHaveClass('h-full');
  });

  it('outer container does not have h-full when naturalHeight is true', () => {
    const { container } = render(<DataTable data={rows} columns={columns} naturalHeight />);
    expect(container.firstChild).not.toHaveClass('h-full');
  });

  it('thead does not have sticky class — sticky is per-cell to avoid nested-sticky breakage', () => {
    render(<DataTable data={rows} columns={columns} />);
    const thead = document.querySelector('thead');
    const ths = document.querySelectorAll('th');
    expect(thead).not.toHaveClass('sticky');
    expect(ths[0]).toHaveClass('sticky');
  });

  it('thead does not have sticky class when naturalHeight is true', () => {
    render(<DataTable data={rows} columns={columns} naturalHeight />);
    const thead = document.querySelector('thead');
    expect(thead).not.toHaveClass('sticky');
  });
});

describe('DataTable — column pinning', () => {
  const pinnedColumns: ColumnDef<Row>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'age', header: 'Age' }
  ];

  // jsdom reports scrollWidth=0 so the ResizeObserver effect never sets showPinToggle=true.
  // Simulate a scrollable container so pin toggle tests can find the button.
  let originalResizeObserver: typeof ResizeObserver;
  beforeEach(() => {
    originalResizeObserver = globalThis.ResizeObserver;

    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      configurable: true,
      get: () => 500
    });

    // Class-based mock so `new ResizeObserver(cb)` works; fires callback immediately
    // on observe() so showPinToggle is set within the same act() as render().
    class MockResizeObserver {
      private cb: ResizeObserverCallback;
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
      }
      observe = () => {
        this.cb([], this as unknown as ResizeObserver);
      };
      unobserve = () => {};
      disconnect = () => {};
    }
    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
  });

  afterEach(() => {
    globalThis.ResizeObserver = originalResizeObserver;
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      configurable: true,
      get: () => 0
    });
  });

  it('first data column header cell has sticky class by default', () => {
    render(<DataTable data={rows} columns={pinnedColumns} />);
    const ths = document.querySelectorAll('th');
    // All header cells are sticky (per-cell sticky pattern); pinned cells are distinguished by z-20
    expect(ths[0]).toHaveClass('sticky');
    expect(ths[0]).toHaveClass('z-20'); // first data col is pinned by default
    expect(ths[1]).toHaveClass('sticky');
    expect(ths[1]).not.toHaveClass('z-20'); // second col is not pinned
  });

  it('selectable+expandable utility column headers are pinned', () => {
    render(
      <DataTable
        data={rows}
        columns={pinnedColumns}
        selectable
        expandable={{ getRowCanExpand: () => false, renderExpandedRow: () => null }}
      />
    );
    const ths = document.querySelectorAll('th');
    // [0]=__expand, [1]=__select, [2]=Name (first real), [3]=Age
    // All cells sticky; pinned ones carry z-20
    expect(ths[0]).toHaveClass('z-20');
    expect(ths[1]).toHaveClass('z-20');
    expect(ths[2]).toHaveClass('z-20');
    expect(ths[3]).not.toHaveClass('z-20');
  });

  it('first data column body cells have sticky class', () => {
    render(<DataTable data={rows} columns={pinnedColumns} />);
    const dataRows = screen.getAllByRole('row').slice(1);
    for (const row of dataRows) {
      const tds = row.querySelectorAll('td');
      expect(tds[0]).toHaveClass('sticky');
      expect(tds[1]).not.toHaveClass('sticky');
    }
  });

  it('pin toggle button renders in first data column header', () => {
    render(<DataTable data={rows} columns={pinnedColumns} />);
    expect(screen.getByRole('button', { name: /pin first column|unpin first column/i })).toBeInTheDocument();
  });

  it('widens the first header cap by the pin toggle width so the label is not overlapped', () => {
    render(<DataTable data={rows} columns={[{ ...pinnedColumns[0], size: 120 }, pinnedColumns[1]]} />);
    const ths = document.querySelectorAll('th');
    expect(ths[0]).toHaveStyle({ maxWidth: '148px' });
    expect(ths[1]).toHaveStyle({ maxWidth: '150px' });
  });

  it('keeps the first header at its column size in resize mode so the actions column is not squeezed', () => {
    render(
      <DataTable data={rows} columns={[{ ...pinnedColumns[0], size: 120 }, pinnedColumns[1]]} enableColumnResizing />
    );
    expect(screen.getByRole('button', { name: /pin first column|unpin first column/i })).toBeInTheDocument();
    expect(document.querySelectorAll('th')[0]).toHaveStyle({ width: '120px' });
  });

  it('clicking pin toggle removes first column from pin state', async () => {
    const user = userEvent.setup();
    render(<DataTable data={rows} columns={pinnedColumns} />);
    const ths = document.querySelectorAll('th');
    expect(ths[0]).toHaveClass('z-20'); // initially pinned

    const toggle = screen.getByRole('button', { name: /unpin first column/i });
    await user.click(toggle);

    // sticky remains (all header cells are sticky); z-20 is removed when unpinned
    expect(ths[0]).not.toHaveClass('z-20');
    expect(screen.getByRole('button', { name: /pin first column/i })).toBeInTheDocument();
  });

  it('clicking pin toggle again re-pins the first column', async () => {
    const user = userEvent.setup();
    render(<DataTable data={rows} columns={pinnedColumns} />);

    await user.click(screen.getByRole('button', { name: /unpin first column/i }));
    await user.click(screen.getByRole('button', { name: /pin first column/i }));

    const ths = document.querySelectorAll('th');
    expect(ths[0]).toHaveClass('sticky');
  });

  it('pin toggle does not render when no non-utility columns exist', () => {
    render(<DataTable data={rows} columns={[]} selectable />);
    expect(screen.queryByRole('button', { name: /pin.*column/i })).not.toBeInTheDocument();
  });

  it('utility column pins are preserved when first data column is unpinned', async () => {
    const user = userEvent.setup();
    render(<DataTable data={rows} columns={pinnedColumns} selectable />);
    // [0]=__select, [1]=Name, [2]=Age
    const ths = document.querySelectorAll('th');
    expect(ths[0]).toHaveClass('z-20'); // __select always pinned
    expect(ths[1]).toHaveClass('z-20'); // Name initially pinned

    await user.click(screen.getByRole('button', { name: /unpin first column/i }));

    expect(ths[0]).toHaveClass('z-20'); // __select still pinned
    expect(ths[1]).not.toHaveClass('z-20'); // Name unpinned
  });

  it('pins the select column when selectable turns on after mount', () => {
    const { rerender } = render(<DataTable data={rows} columns={pinnedColumns} />);
    rerender(<DataTable data={rows} columns={pinnedColumns} selectable />);
    const ths = document.querySelectorAll('th');
    expect(ths[0]).toHaveClass('z-20'); // __select
    expect(ths[1]).toHaveClass('z-20'); // Name
  });

  it('pins the first visible column when the leading column is hidden by default', () => {
    const columnsWithHidden: ColumnDef<Row>[] = [
      { id: 'id', accessorKey: 'id', header: 'Id', meta: { defaultHidden: true } },
      ...pinnedColumns
    ];
    render(<DataTable data={rows} columns={columnsWithHidden} />);
    const ths = document.querySelectorAll('th');
    expect(ths[0]).toHaveTextContent('Name');
    expect(ths[0]).toHaveClass('z-20');
    expect(screen.getByRole('button', { name: /unpin first column/i })).toBeInTheDocument();
  });
});

describe('DataTable — disabled rows', () => {
  it('marks rows where getRowDisabled returns true', () => {
    render(<DataTable data={rows} columns={columns} getRowDisabled={(row) => row.id === '1'} />);
    const dataRows = screen.getAllByRole('row').slice(1);
    expect(dataRows[0]).toHaveAttribute('data-disabled', 'true');
    expect(dataRows[1]).not.toHaveAttribute('data-disabled');
  });

  it('does not fire onRowClick on a disabled row', () => {
    const onRowClick = vi.fn();
    render(
      <DataTable data={rows} columns={columns} onRowClick={onRowClick} getRowDisabled={(row) => row.id === '1'} />
    );
    fireEvent.click(screen.getByRole('cell', { name: 'Ada' }));
    expect(onRowClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('cell', { name: 'Grace' }));
    expect(onRowClick).toHaveBeenCalledWith(rows[1]);
  });
});

describe('DataTable — offset pagination', () => {
  it('calls onPageChange when next/prev clicked', () => {
    const onPageChange = vi.fn();
    render(
      <DataTable
        data={rows}
        columns={columns}
        pagination={{ mode: 'offset', page: 1, pageSize: 10, total: 50, onPageChange }}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('disables Previous on the first page', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        pagination={{ mode: 'offset', page: 1, pageSize: 10, total: 50, onPageChange: vi.fn() }}
      />
    );
    const prev = screen.getByRole('button', { name: /previous page/i });
    expect(prev).toBeDisabled();
    expect(prev).toHaveAttribute('aria-disabled', 'true');
  });

  it('disables Next on the last page', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        pagination={{ mode: 'offset', page: 5, pageSize: 10, total: 50, onPageChange: vi.fn() }}
      />
    );
    const next = screen.getByRole('button', { name: /next page/i });
    expect(next).toBeDisabled();
    expect(next).toHaveAttribute('aria-disabled', 'true');
  });

  it('marks the current page button with aria-current="page"', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        pagination={{ mode: 'offset', page: 3, pageSize: 10, total: 50, onPageChange: vi.fn() }}
      />
    );
    expect(screen.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Page 1' })).not.toHaveAttribute('aria-current');
  });

  it('clicking a numbered page button calls onPageChange with that page', () => {
    const onPageChange = vi.fn();
    render(
      <DataTable
        data={rows}
        columns={columns}
        pagination={{ mode: 'offset', page: 1, pageSize: 10, total: 50, onPageChange }}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Page 4' }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it('renders all pages when total ≤ 7', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        pagination={{ mode: 'offset', page: 1, pageSize: 10, total: 70, onPageChange: vi.fn() }}
      />
    );
    for (let p = 1; p <= 7; p++) {
      expect(screen.getByRole('button', { name: `Page ${p}` })).toBeInTheDocument();
    }
  });

  it('truncates with ellipsis when there are many pages', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        pagination={{ mode: 'offset', page: 5, pageSize: 10, total: 200, onPageChange: vi.fn() }}
      />
    );
    // Always show first and last
    expect(screen.getByRole('button', { name: 'Page 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 20' })).toBeInTheDocument();
    // Current ± 1
    expect(screen.getByRole('button', { name: 'Page 4' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 5' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 6' })).toBeInTheDocument();
    // Pages outside that band aren't rendered
    expect(screen.queryByRole('button', { name: 'Page 2' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Page 19' })).not.toBeInTheDocument();
  });

  it('marks the current page button busy when pagination.isLoading is true', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        pagination={{ mode: 'offset', page: 3, pageSize: 10, total: 50, isLoading: true, onPageChange: vi.fn() }}
      />
    );
    const current = screen.getByRole('button', { name: 'Page 3' });
    expect(current).toHaveAttribute('aria-busy', 'true');
    // Other page buttons should not be busy.
    expect(screen.getByRole('button', { name: 'Page 2' })).not.toHaveAttribute('aria-busy', 'true');
  });

  it('wraps the pagination buttons in a <nav aria-label="Pagination">', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        pagination={{ mode: 'offset', page: 1, pageSize: 10, total: 50, onPageChange: vi.fn() }}
      />
    );
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
  });
});

describe('DataTable — load more', () => {
  it('renders a Load more button that calls onLoadMore', () => {
    const onLoadMore = vi.fn();
    render(<DataTable data={rows} columns={columns} pagination={{ mode: 'loadMore', hasMore: true, onLoadMore }} />);
    fireEvent.click(screen.getByRole('button', { name: /load more/i }));
    expect(onLoadMore).toHaveBeenCalled();
  });

  it('does not render the button when hasMore is false', () => {
    render(
      <DataTable data={rows} columns={columns} pagination={{ mode: 'loadMore', hasMore: false, onLoadMore: vi.fn() }} />
    );
    expect(screen.queryByRole('button', { name: /load more/i })).not.toBeInTheDocument();
  });
});

describe('DataTable — virtualization', () => {
  it('only renders rows in the viewport when virtualized is true', () => {
    const big = Array.from({ length: 1000 }, (_, i) => ({ id: String(i), name: `Row ${i}` }));
    render(
      <div style={{ height: 400 }}>
        <DataTable data={big} columns={columns} virtualized />
      </div>
    );
    // Without virtualization, 1000 rows would be in the DOM. Expect far fewer.
    expect(screen.getAllByRole('row').length).toBeLessThan(100);
  });
});

describe('DataTable — virtualized + load more', () => {
  // The virtualized + loadMore combo triggers `onLoadMore` via an
  // IntersectionObserver on a sentinel below the table. jsdom doesn't implement
  // IO, so we stub it and capture the callback to fire intersections manually.
  type IntersectCb = (entries: { isIntersecting: boolean }[]) => void;

  const setupIOStub = () => {
    let trigger: IntersectCb | null = null;
    class MockIO {
      constructor(cb: IntersectCb) {
        trigger = cb;
      }
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
    vi.stubGlobal('IntersectionObserver', MockIO);
    return {
      fire: () => (trigger as IntersectCb | null)?.([{ isIntersecting: true }])
    };
  };

  it('calls onLoadMore when the sentinel intersects', () => {
    const io = setupIOStub();
    const onLoadMore = vi.fn();
    render(
      <div style={{ height: 400 }}>
        <DataTable
          data={Array.from({ length: 5 }, (_, i) => ({ id: String(i), name: `R${i}` }))}
          columns={columns}
          virtualized
          pagination={{ mode: 'loadMore', hasMore: true, onLoadMore }}
        />
      </div>
    );
    io.fire();
    expect(onLoadMore).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('does not call onLoadMore while isLoadingMore is true', () => {
    const io = setupIOStub();
    const onLoadMore = vi.fn();
    render(
      <div style={{ height: 400 }}>
        <DataTable
          data={Array.from({ length: 5 }, (_, i) => ({ id: String(i), name: `R${i}` }))}
          columns={columns}
          virtualized
          pagination={{ mode: 'loadMore', hasMore: true, isLoadingMore: true, onLoadMore }}
        />
      </div>
    );
    // No observer attached when isLoadingMore is true, so firing should be a no-op.
    io.fire();
    expect(onLoadMore).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});

describe('DataTable — expandable', () => {
  it('renders an expand chevron and shows the expanded row content on click', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        expandable={{
          getRowCanExpand: () => true,
          renderExpandedRow: (row) => <div data-testid={`details-${row.id}`}>Details for {row.name}</div>
        }}
      />
    );
    fireEvent.click(screen.getAllByRole('button', { name: /expand/i })[0]);
    expect(screen.getByTestId('details-1')).toHaveTextContent('Details for Ada');
  });
});

describe('DataTable — toolbar', () => {
  // searchbox → the wrapper DataTableSearch renders → the start group → the row.
  const toolbarRow = () => screen.getByRole('searchbox').parentElement?.parentElement?.parentElement;

  it('renders search + visibility menu + toolbarActions slot in the toolbar', () => {
    render(
      <DataTable data={rows} columns={columns} searchable columnVisibility toolbarActions={<button>New row</button>} />
    );
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /columns/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New row' })).toBeInTheDocument();
  });

  it('spreads the two groups apart by default', () => {
    render(
      <DataTable data={rows} columns={columns} searchable columnVisibility toolbarActions={<button>New row</button>} />
    );
    expect(toolbarRow()).toHaveClass('justify-between');
  });

  it('lets classOverrides.toolbar replace the default justification', () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        searchable
        columnVisibility
        toolbarActions={<button>New row</button>}
        classOverrides={{ toolbar: 'justify-start' }}
      />
    );
    // cn() drops the default rather than leaving both to fight it out.
    expect(toolbarRow()).toHaveClass('justify-start');
    expect(toolbarRow()).not.toHaveClass('justify-between');
  });
});

describe('DataTable — row click', () => {
  it('calls onRowClick with the row data when a row is clicked', () => {
    const onRowClick = vi.fn();
    render(<DataTable data={rows} columns={columns} onRowClick={onRowClick} />);
    fireEvent.click(screen.getByRole('cell', { name: 'Ada' }));
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });

  it.each(['{Enter}', ' '])('calls onRowClick when %s is pressed on the focused row', async (key) => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(<DataTable data={rows} columns={columns} onRowClick={onRowClick} />);
    screen.getByRole('cell', { name: 'Ada' }).closest('tr')?.focus();
    await user.keyboard(key);
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });

  it('leaves Enter on a link inside the row to the link', () => {
    const onRowClick = vi.fn();
    const cols: ColumnDef<(typeof rows)[0]>[] = [
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row }) => <a href={`#${row.original.id}`}>{row.original.name}</a>
      }
    ];
    render(<DataTable data={rows} columns={cols} onRowClick={onRowClick} />);
    const notPrevented = fireEvent.keyDown(screen.getByRole('link', { name: 'Ada' }), { key: 'Enter' });
    expect(notPrevented).toBe(true);
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('does not call onRowClick when a menu action is chosen with the keyboard', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onDelete = vi.fn();
    const cols: ColumnDef<(typeof rows)[0]>[] = [
      { accessorKey: 'name', header: 'Name' },
      { id: 'actions', meta: { actions: () => [{ label: 'Delete', onClick: onDelete }] } }
    ];
    render(<DataTable data={rows} columns={cols} onRowClick={onRowClick} />);
    screen.getAllByRole('button', { name: /open menu/i })[0].focus();
    await user.keyboard('{Enter}');
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalled();
    expect(onRowClick).not.toHaveBeenCalled();
  });
});

describe('DataTable — inline actions', () => {
  it('renders each action as an icon button when actionsLayout is inline', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const cols: ColumnDef<(typeof rows)[0]>[] = [
      { accessorKey: 'name', header: 'Name' },
      {
        id: 'actions',
        meta: {
          actionsLayout: 'inline',
          actions: () => [
            { label: 'Edit', onClick: onEdit },
            { label: 'Delete', onClick: onDelete, destructive: true }
          ]
        }
      }
    ];
    render(<DataTable data={rows} columns={cols} />);
    // No menu button in inline mode.
    expect(screen.queryByRole('button', { name: /open menu/i })).not.toBeInTheDocument();
    // Two buttons per row, each with the action label as accessible name.
    const editButtons = screen.getAllByRole('button', { name: 'Edit' });
    expect(editButtons).toHaveLength(2);
    fireEvent.click(editButtons[0]);
    expect(onEdit).toHaveBeenCalled();
  });

  it('inline action click does not bubble to onRowClick', () => {
    const onRowClick = vi.fn();
    const onEdit = vi.fn();
    const cols: ColumnDef<(typeof rows)[0]>[] = [
      { accessorKey: 'name', header: 'Name' },
      {
        id: 'actions',
        meta: {
          actionsLayout: 'inline',
          actions: () => [{ label: 'Edit', onClick: onEdit }]
        }
      }
    ];
    render(<DataTable data={rows} columns={cols} onRowClick={onRowClick} />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    expect(onEdit).toHaveBeenCalled();
    expect(onRowClick).not.toHaveBeenCalled();
  });
});

describe('DataTable — actions column', () => {
  it('renders a dropdown menu with provided action items', async () => {
    const onClick = vi.fn();
    const cols: ColumnDef<(typeof rows)[0]>[] = [
      { accessorKey: 'name', header: 'Name' },
      { id: 'actions', meta: { actions: () => [{ label: 'Edit', onClick }] } }
    ];
    const user = userEvent.setup();
    render(<DataTable data={rows} columns={cols} />);
    await user.click(screen.getAllByRole('button', { name: /open menu/i })[0]);
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe('DataTable — empty/loading/no-results', () => {
  it('renders skeleton rows when isLoading is true', () => {
    render(<DataTable data={[]} columns={columns} isLoading skeletonRowCount={4} />);
    expect(screen.getAllByTestId('data-table-skeleton-row')).toHaveLength(4);
  });

  it('renders the noResultsState when filtered to zero rows', () => {
    render(<DataTable data={rows} columns={columns} searchTerm='zzz' noResultsState={<div>No matches</div>} />);
    expect(screen.getByText('No matches')).toBeInTheDocument();
  });

  it('renders the same noResultsState when data is empty with no filters active', () => {
    render(<DataTable data={[]} columns={columns} noResultsState={<div>No matches</div>} />);
    expect(screen.getByText('No matches')).toBeInTheDocument();
  });
});

describe('DataTable — escape hatch', () => {
  it('forwards the TanStack table instance via ref', () => {
    const ref = createRef<TableInstance<(typeof rows)[0]>>();
    render(<DataTable ref={ref} data={rows} columns={columns} />);
    expect(ref.current?.getRowModel().rows).toHaveLength(2);
  });
});

describe('DataTable — multi-sort', () => {
  it('honours shift+click to add a second sort column when multiSort is on', () => {
    const data = [
      { id: '1', name: 'B', age: 1 },
      { id: '2', name: 'B', age: 2 },
      { id: '3', name: 'A', age: 3 }
    ];
    const cols: ColumnDef<(typeof data)[0]>[] = [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'age', header: 'Age' }
    ];
    render(<DataTable data={data} columns={cols} multiSort />);
    fireEvent.click(screen.getByRole('button', { name: /name/i }));
    fireEvent.click(screen.getByRole('button', { name: /age/i }), { shiftKey: true });
    // First sort: name asc → A, B, B; second sort: age asc within name groups
    const dataRows = screen.getAllByRole('row').slice(1); // skip header row
    expect(dataRows[0]).toHaveTextContent('A');
    expect(dataRows[1]).toHaveTextContent('B1');
    expect(dataRows[2]).toHaveTextContent('B2');
  });
});

describe('DataTable — column resizing', () => {
  type Person = { id: string; name: string; email: string };
  const people: Person[] = [{ id: '1', name: 'Ada', email: 'ada@example.com' }];
  const resizeColumns: ColumnDef<Person>[] = [
    { accessorKey: 'name', header: 'Name', size: 200 },
    { accessorKey: 'email', header: 'Email', size: 240 }
  ];
  const emailHeader = () => screen.getByRole('columnheader', { name: 'Email' });

  it('renders a resize handle on each data column when enableColumnResizing is true', () => {
    render(<DataTable data={people} columns={resizeColumns} enableColumnResizing />);
    expect(screen.getAllByRole('separator')).toHaveLength(2);
    expect(within(emailHeader()).getByRole('separator')).toBeInTheDocument();
  });

  it('renders no handles when enableColumnResizing is absent', () => {
    render(<DataTable data={people} columns={resizeColumns} />);
    expect(screen.queryAllByRole('separator')).toHaveLength(0);
  });

  it('renders no handles when enableColumnResizing is false', () => {
    render(<DataTable data={people} columns={resizeColumns} enableColumnResizing={false} />);
    expect(screen.queryAllByRole('separator')).toHaveLength(0);
  });

  it('omits the handle on a column with enableResizing: false', () => {
    const cols: ColumnDef<Person>[] = [resizeColumns[0], { ...resizeColumns[1], enableResizing: false }];
    render(<DataTable data={people} columns={cols} enableColumnResizing />);
    expect(within(emailHeader()).queryByRole('separator')).toBeNull();
    expect(screen.getAllByRole('separator')).toHaveLength(1);
  });

  it('omits handles on the select and actions columns', () => {
    const cols: ColumnDef<Person>[] = [
      ...resizeColumns,
      { id: 'actions', meta: { actions: () => [{ label: 'Edit', onClick: () => {} }] } }
    ];
    render(<DataTable data={people} columns={cols} selectable enableColumnResizing />);
    // Only the two data columns get handles.
    expect(screen.getAllByRole('separator')).toHaveLength(2);
  });

  it('keeps the default layout when enableColumnResizing is absent', () => {
    render(<DataTable data={people} columns={resizeColumns} />);
    expect(screen.getByRole('table')).not.toHaveClass('table-fixed');
    expect(emailHeader()).toHaveStyle({ maxWidth: '240px' });
    expect(emailHeader().style.width).toBe('');
    expect(document.querySelectorAll('thead th')).toHaveLength(2);
  });

  it('switches to fixed layout with explicit header widths when enabled', () => {
    render(<DataTable data={people} columns={resizeColumns} enableColumnResizing />);
    const table = screen.getByRole('table');
    expect(table).toHaveClass('table-fixed');
    expect(table).toHaveStyle({ width: '440px', minWidth: '100%' });
    expect(emailHeader()).toHaveStyle({ width: '240px' });
  });

  it('resizes a column by dragging its handle', () => {
    render(<DataTable data={people} columns={resizeColumns} enableColumnResizing />);
    const handle = within(emailHeader()).getByRole('separator');

    fireEvent.mouseDown(handle, { clientX: 500 });
    fireEvent.mouseMove(document, { clientX: 560 });
    fireEvent.mouseUp(document, { clientX: 560 });

    expect(emailHeader()).toHaveStyle({ width: '300px' });
  });

  it('stops shrinking at the 80px minimum', () => {
    render(<DataTable data={people} columns={resizeColumns} enableColumnResizing />);
    const handle = within(emailHeader()).getByRole('separator');

    fireEvent.mouseDown(handle, { clientX: 500 });
    fireEvent.mouseMove(document, { clientX: 0 });
    fireEvent.mouseUp(document, { clientX: 0 });

    expect(emailHeader()).toHaveStyle({ width: '80px' });
  });

  it('resets a column to its declared size on double-click', () => {
    render(<DataTable data={people} columns={resizeColumns} enableColumnResizing />);
    const handle = within(emailHeader()).getByRole('separator');

    fireEvent.mouseDown(handle, { clientX: 500 });
    fireEvent.mouseMove(document, { clientX: 560 });
    fireEvent.mouseUp(document, { clientX: 560 });
    fireEvent.doubleClick(handle);

    expect(emailHeader()).toHaveStyle({ width: '240px' });
  });

  it('gives the actions column no width so it absorbs leftover space', () => {
    const cols: ColumnDef<Person>[] = [
      ...resizeColumns,
      { id: 'actions', meta: { actions: () => [{ label: 'Edit', onClick: () => {} }] } }
    ];
    render(<DataTable data={people} columns={cols} enableColumnResizing />);
    const actionsHeader = screen.getAllByRole('columnheader').at(-1)!;
    expect(actionsHeader.style.width).toBe('');
    expect(actionsHeader).not.toHaveClass('w-px');
  });

  it('adds a width-less filler column when there is no actions column', () => {
    render(<DataTable data={people} columns={resizeColumns} enableColumnResizing />);
    const headerCells = document.querySelectorAll('thead th');
    expect(headerCells).toHaveLength(3);
    const filler = headerCells[2] as HTMLElement;
    expect(filler).toHaveAttribute('aria-hidden', 'true');
    expect(filler.style.width).toBe('');
    expect(document.querySelectorAll('tbody tr')[0].querySelectorAll('td')).toHaveLength(3);
  });

  it('omits the filler column when an actions column absorbs the slack', () => {
    const cols: ColumnDef<Person>[] = [
      ...resizeColumns,
      { id: 'actions', meta: { actions: () => [{ label: 'Edit', onClick: () => {} }] } }
    ];
    render(<DataTable data={people} columns={cols} enableColumnResizing />);
    expect(document.querySelectorAll('thead th')).toHaveLength(3);
    expect(document.querySelector('thead th[aria-hidden]')).toBeNull();
  });

  it('spans the empty state across the filler column', () => {
    render(<DataTable data={[]} columns={resizeColumns} enableColumnResizing />);
    expect(document.querySelector('tbody td')).toHaveAttribute('colspan', '3');
  });
});
