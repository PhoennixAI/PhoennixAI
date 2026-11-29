'use client';

import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TablePaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange?: (nextSize: number) => void;
  pageSizeOptions?: number[];
  itemLabel?: string;
}

/**
 * Reusable flat pagination bar shared across every CMS table (server- and client-paginated).
 */
export default function TablePagination({
  page,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 15, 25, 50],
  itemLabel = 'records',
}: TablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / Math.max(1, pageSize)));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startItem = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalCount, currentPage * pageSize);

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const windowSize = 5;
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + windowSize - 1);
    start = Math.max(1, end - windowSize + 1);
    for (let p = start; p <= end; p += 1) {
      pages.push(p);
    }
    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="admin-pagination" role="navigation" aria-label="Table pagination">
      <div className="admin-pagination-meta">
        <span>
          SHOWING <strong>{startItem}</strong>–<strong>{endItem}</strong> OF{' '}
          <strong>{totalCount}</strong> {itemLabel.toUpperCase()}
        </span>
        {onPageSizeChange && (
          <label className="admin-pagination-size">
            <span>PER PAGE</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="admin-select"
              style={{ width: 'auto', padding: '4px 8px', fontSize: '0.74rem' }}
              aria-label="Rows per page"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="admin-pagination-controls">
        <button
          type="button"
          className="admin-btn-secondary"
          style={{ padding: '5px 9px' }}
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={13} /> Prev
        </button>

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            className={`admin-page-num ${num === currentPage ? 'active' : ''}`}
            aria-current={num === currentPage ? 'page' : undefined}
            onClick={() => onPageChange(num)}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          className="admin-btn-secondary"
          style={{ padding: '5px 9px' }}
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          Next <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}

