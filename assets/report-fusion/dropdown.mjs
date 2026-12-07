export function createReportDropdown(React, { Root, Trigger, Portal, Content }) {
  const { createElement: h, Children, isValidElement, Fragment, useEffect, useId, useRef, useState } = React;

  function optionText(children) {
    return Children.toArray(children).map(child =>
      isValidElement(child) ? optionText(child.props.children) : String(child)).join('');
  }

  function collectOptions(children, disabled = false) {
    return Children.toArray(children).flatMap(child => {
      if (!isValidElement(child)) return [];
      if (child.type === 'optgroup' || child.type === Fragment) {
        return collectOptions(child.props.children, disabled || child.props.disabled);
      }
      if (child.type !== 'option') return [];
      const label = child.props.label ?? optionText(child.props.children);
      return [{ label, value: String(child.props.value ?? label), disabled: disabled || child.props.disabled }];
    });
  }

  return function ReportDropdown({ children, options, onValueChange, className, style, id, value,
    defaultValue, disabled, multiple, size, onChange, values, onValuesChange, allValue, placeholder,
    onExpandedChange, ...attributes }) {
    const uid = useId();
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [highlight, setHighlight] = useState('');
    const [localValue, setLocalValue] = useState(defaultValue == null ? undefined : String(defaultValue));
    const proxy = useRef(null);
    const trigger = useRef(null);
    const listbox = useRef(null);
    const searchInput = useRef(null);
    const listId = uid + '-options';
    const items = options?.map(([key, label]) => ({ value: String(key), label })) ?? collectOptions(children);
    const selected = items.find(item => item.value === (value == null ? localValue : String(value))) ??
      items.find(item => !item.disabled) ?? items[0];
    const multiselect = Boolean(onValuesChange);
    const picked = (values ?? []).map(String);
    const isSelected = item => multiselect
      ? picked.includes(item.value) || (!picked.length && item.value === allValue)
      : item === selected;
    const displayValue = !multiselect ? selected?.label
      : picked.length > 1 ? `已选 ${picked.length} 项`
      : items.find(isSelected)?.label;
    const searchEnabled = items.length >= 8;
    const term = search.trim().toLocaleLowerCase();
    const visible = items.filter(item => !term || item.label.toLocaleLowerCase().includes(term));
    const enabled = visible.filter(item => !item.disabled);
    const current = enabled.find(item => item.value === highlight) ?? enabled[0];
    const activeId = current ? listId + '-' + visible.indexOf(current) : undefined;

    useEffect(() => {
      if (!open || !activeId || !listbox.current) return;
      const list = listbox.current;
      const item = document.getElementById(activeId);
      if (!item) return;
      const top = item.offsetTop;
      if (top < list.scrollTop) list.scrollTop = top;
      if (top + item.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = top + item.offsetHeight - list.clientHeight;
      }
    }, [open, activeId]);

    if (multiple || size > 1) {
      return h('select', { ...attributes, children, className, style, id, value, defaultValue, disabled, multiple, size, onChange });
    }

    const show = next => {
      if (next) {
        setSearch('');
        setHighlight(items.find(isSelected)?.value ?? '');
      }
      setOpen(next);
      onExpandedChange?.(next);
    };
    const choose = item => {
      if (!item || item.disabled) return;
      if (multiselect) {
        onValuesChange(item.value === allValue ? [] : picked.includes(item.value)
          ? picked.filter(key => key !== item.value) : [...picked, item.value]);
        return;
      }
      show(false);
      if (item.value === selected?.value) return;
      setLocalValue(item.value);
      if (onValueChange) {
        onValueChange(item.value);
      } else if (proxy.current) {
        proxy.current.value = item.value;
        proxy.current.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };
    const navigate = event => {
      const { key, target } = event;
      const typing = target === searchInput.current;
      if (event.nativeEvent.isComposing) return;
      if (key === 'Tab') {
        event.stopPropagation();
        trigger.current?.focus();
        show(false);
        return;
      }
      if (key === 'Enter' || (key === ' ' && !typing)) {
        event.preventDefault();
        choose(current);
        return;
      }
      if (!(key === 'ArrowDown' || key === 'ArrowUp' || (!typing && (key === 'Home' || key === 'End')))) return;
      event.preventDefault();
      if (!enabled.length) return;
      const index = enabled.indexOf(current);
      if (key === 'Home') setHighlight(enabled[0]?.value ?? '');
      else if (key === 'End') setHighlight(enabled.at(-1)?.value ?? '');
      else setHighlight(enabled[(index + (key === 'ArrowDown' ? 1 : enabled.length - 1)) % enabled.length]?.value ?? '');
    };
    const triggerAttributes = Object.fromEntries(Object.entries(attributes).filter(([name]) =>
      name.startsWith('aria-') || name.startsWith('data-') || ['title', 'tabIndex'].includes(name)));

    return h(Fragment, null,
      h(Root, { open, onOpenChange: show },
        h(Trigger, { asChild: true }, h('button', {
          ...triggerAttributes, ref: trigger, type: 'button', id, style, disabled,
          className: ['report-select-trigger', className].filter(Boolean).join(' '),
          role: 'combobox', 'aria-haspopup': 'listbox', 'aria-controls': open ? listId : undefined,
          'aria-expanded': open, 'data-open': open ? '' : undefined,
          onKeyDown: event => {
            if (open || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
            event.preventDefault();
            show(true);
          },
        },
        h('span', { className: 'report-select-value' }, displayValue ?? placeholder ?? '暂无选项'),
        h('svg', { viewBox: '0 0 16 16', className: 'report-select-chevron', 'aria-hidden': true },
          h('path', { d: 'm4 6 4 4 4-4' })))),
        h(Portal, { container: trigger.current?.closest('dialog') ?? undefined },
          h(Content, {
            asChild: true, align: 'start', sideOffset: 6, collisionPadding: 8,
            onOpenAutoFocus: event => {
              event.preventDefault();
              (searchInput.current || listbox.current)?.focus();
            },
          },
          h('div', { className: 'report-select-popup', role: 'presentation', 'data-searchable': searchEnabled ? '' : undefined,
            onKeyDown: navigate },
            searchEnabled && h('input', {
              ref: searchInput, type: 'search', className: 'report-select-search', value: search,
              placeholder: '搜索选项', 'aria-label': '搜索选项', role: 'combobox', 'aria-autocomplete': 'list',
              'aria-expanded': true, 'aria-controls': listId, 'aria-activedescendant': activeId,
              onChange: event => { setSearch(event.target.value); setHighlight(''); },
            }),
            h('div', {
              ref: listbox, id: listId, role: 'listbox', className: 'report-select-options', tabIndex: -1,
              'aria-label': attributes['aria-label'] ?? '选项',
              'aria-multiselectable': multiselect || undefined,
              'aria-activedescendant': searchEnabled ? undefined : activeId,
            },
            visible.map((item, index) => h('div', {
              key: index, id: listId + '-' + index, role: 'option', className: 'report-select-option',
              'aria-selected': isSelected(item), 'aria-disabled': item.disabled || undefined,
              'data-active': item === current ? '' : undefined,
              onPointerMove: event => {
                if (event.pointerType === 'mouse' && !item.disabled && item !== current) setHighlight(item.value);
              },
              onClick: () => choose(item),
            }, h('span', null, item.label),
            isSelected(item) && h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
              h('path', { d: 'm3.5 8 3 3 6-6' })))),
            !visible.length && h('div', { role: 'status', className: 'report-select-empty' }, '没有匹配的选项')))))),
      !onValueChange && !multiselect && h('select', {
        ref: proxy, hidden: true, tabIndex: -1, 'aria-hidden': true, className: 'report-select-proxy',
        name: attributes.name, form: attributes.form, value, defaultValue, disabled, onChange,
      }, children));
  };
}
