const countDuration = 520;
const numericText = /^([^\d+\-]*)([+-]?\d[\d,]*(?:\.\d+)?)([^\d]*)$/;

export function createReportMetricMotion(React) {
  const { createContext, createElement: h, useContext, useLayoutEffect, useMemo, useRef } = React;
  const MotionEntry = createContext(null);

  function ReportMotionScope({ active, children }) {
    const entry = useMemo(() => active ? new Set() : null, [active]);
    return h(MotionEntry.Provider, { value: entry }, children);
  }

  function ReportNumber({ value, metric }) {
    const entry = useContext(MotionEntry);
    const display = useRef(null);
    const text = typeof value === 'number' ? String(value) : value;

    useLayoutEffect(() => {
      if (!entry || entry.has(metric) || typeof text !== 'string') return;
      const match = text.match(numericText);
      if (!match) return;

      const [, prefix, digits, suffix] = match;
      const target = Number(digits.replaceAll(',', ''));
      entry.add(metric);
      if (!target || !Number.isFinite(target) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const fractionDigits = digits.split('.')[1]?.length ?? 0;
      const format = new Intl.NumberFormat('en-US', {
        useGrouping: digits.includes(','),
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
        signDisplay: digits.startsWith('+') ? 'always' : 'auto',
      });
      const rolling = display.current;
      const container = rolling.parentElement;
      const write = number => { rolling.textContent = prefix + format.format(number) + suffix; };
      const finish = () => {
        delete container.dataset.counting;
        rolling.textContent = '';
      };
      const started = performance.now();
      let frame;
      const tick = now => {
        const progress = Math.min(1, (now - started) / countDuration);
        if (progress >= 1) {
          finish();
          return;
        }
        write(target * (1 - (1 - progress) ** 3));
        frame = requestAnimationFrame(tick);
      };

      write(0);
      container.dataset.counting = '';
      frame = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(frame);
        finish();
      };
    }, [entry, metric, text]);

    if (typeof text !== 'string') return value;
    return h('span', { className: 'report-metric-number' },
      h('span', { className: 'report-metric-final' }, text),
      h('span', { className: 'report-metric-rolling', ref: display, 'aria-hidden': true }));
  }

  return { ReportMotionScope, ReportNumber };
}
