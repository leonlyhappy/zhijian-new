export function createReportPagination(React, ReportDropdown) {
  const { createElement: h } = React;

  return function ReportPagination({ total, page, pageSize, pageCount, pageSizes = [10, 20, 50],
    onPage, onPageSize, label = '表格分页', sizeLabel = '每页条数', arrowPrefix = '', disabled = false }) {
    const count = Math.max(1, pageCount ?? Math.ceil(total / pageSize));
    const current = Math.min(Math.max(1, page), count);
    const visible = Math.min(5, count);
    const first = Math.max(1, Math.min(current - 2, count - visible + 1));
    const pageButton = (key, text, target, unavailable, label, active) => h('button', {
      key, type: 'button', className: 'report-page-button', disabled: disabled || unavailable, 'aria-label': label,
      'aria-current': active ? 'page' : undefined, onClick: () => onPage(target),
    }, text);

    return h('nav', { className: 'report-table-pagination', 'aria-label': label,
      'data-page': current, 'data-page-size': pageSize },
      h('div', { className: 'report-page-buttons' },
        pageButton('previous', '‹', current - 1, current === 1, `${arrowPrefix}上一页`),
        ...Array.from({ length: visible }, (_, index) => {
          const number = first + index;
          return pageButton(number, number, number, false, `第 ${number} 页`, number === current);
        }),
        pageButton('next', '›', current + 1, current === count, `${arrowPrefix}下一页`)),
      h('span', { className: 'report-page-summary', 'aria-live': 'polite' },
        `第 ${current} / ${count} 页`),
      h(ReportDropdown, { className: 'report-page-size', 'aria-label': sizeLabel, value: pageSize, disabled,
        options: pageSizes.map(size => [size, `每页 ${size} 条`]), onValueChange: size => onPageSize(Number(size)) }));
  };
}
