import { escapeHtml } from './order-records.mjs?v=1';

const menuId = 'order-select-options';

export function orderSelect({ id, choices, selected, sourceAttributes = '' }) {
  const [, label, display = label] = choices.find(([value]) => value === selected) ?? choices[0];
  return `<div class="order-select">
    <button type="button" id="${id}" class="order-select-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${menuId}" aria-labelledby="${id}-label ${id}-value">
      <span id="${id}-value" class="order-select-value">${escapeHtml(display)}</span>
      <span class="order-select-chevron" aria-hidden="true"></span>
    </button>
    <select class="order-select-source" ${sourceAttributes} hidden>
      ${choices.map(([value, name, shortName]) => `<option value="${escapeHtml(value)}" ${value === selected ? 'selected' : ''}${shortName ? ` data-display="${escapeHtml(shortName)}"` : ''}>${escapeHtml(name)}</option>`).join('')}
    </select>
  </div>`;
}

export function initOrderSelects(root) {
  const menu = root.appendChild(document.createElement('div'));
  menu.id = menuId;
  menu.className = 'order-select-menu';
  menu.setAttribute('role', 'listbox');
  const usePopover = typeof menu.showPopover === 'function';
  if (usePopover) menu.setAttribute('popover', 'manual');
  menu.hidden = true;
  let active = null;

  function close() {
    if (!active) return;
    active.trigger.setAttribute('aria-expanded', 'false');
    active.trigger.removeAttribute('aria-activedescendant');
    if (usePopover) menu.hidePopover();
    menu.hidden = true;
    active = null;
  }

  function placeMenu() {
    if (!active) return;
    if (!active.trigger.isConnected || root.hidden) return close();
    const rect = active.trigger.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const margin = 8;
    const gap = 5;
    if (rect.bottom <= 0 || rect.top >= height) return close();
    const menuWidth = Math.min(Math.max(rect.width, 164), width - 2 * margin);
    menu.style.width = `${menuWidth}px`;
    menu.style.left = `${Math.max(margin, Math.min(rect.left, width - menuWidth - margin))}px`;
    const below = height - rect.bottom - gap - margin;
    const above = rect.top - gap - margin;
    const preferredHeight = Math.min(menu.scrollHeight + 2, 250);
    const opensAbove = below < preferredHeight && above > below;
    menu.style.maxHeight = `${Math.max(0, Math.min(preferredHeight, opensAbove ? above : below))}px`;
    menu.style.top = `${opensAbove ? rect.top - gap - menu.offsetHeight : rect.bottom + gap}px`;
  }

  function highlight(index) {
    const option = menu.children[index];
    active.index = index;
    menu.querySelector('[data-highlighted]')?.removeAttribute('data-highlighted');
    option.dataset.highlighted = '';
    active.trigger.setAttribute('aria-activedescendant', option.id);
    const bottom = option.offsetTop + option.offsetHeight;
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop;
    else if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight;
  }

  function open(trigger) {
    close();
    const source = trigger.parentElement.querySelector('select');
    active = { trigger, source, index: source.selectedIndex };
    menu.setAttribute('aria-labelledby', `${trigger.id}-label`);
    menu.replaceChildren(...Array.from(source.options, (option, index) => {
      const item = document.createElement('div');
      item.id = `${menuId}-${index}`;
      item.className = 'order-select-option';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(index === source.selectedIndex));
      item.dataset.optionIndex = index;
      item.textContent = option.text;
      return item;
    }));
    trigger.focus({ preventScroll: true });
    trigger.setAttribute('aria-expanded', 'true');
    menu.hidden = false;
    if (usePopover) menu.showPopover();
    menu.scrollTop = 0;
    placeMenu();
    if (active) highlight(source.selectedIndex);
  }

  function choose(index) {
    const { trigger, source } = active;
    close();
    if (index === source.selectedIndex) return;
    source.selectedIndex = index;
    const selected = source.options[index];
    trigger.querySelector('.order-select-value').textContent = selected.dataset.display ?? selected.text;
    source.dispatchEvent(new Event('input', { bubbles: true }));
    source.dispatchEvent(new Event('change', { bubbles: true }));
  }

  root.addEventListener('click', ({ target }) => {
    const trigger = target.closest('.order-select-trigger');
    if (trigger) {
      if (active?.trigger === trigger) close();
      else open(trigger);
    } else if (active && menu.contains(target)) {
      const option = target.closest('[data-option-index]');
      if (option) choose(Number(option.dataset.optionIndex));
    }
  });

  root.addEventListener('keydown', event => {
    const trigger = event.target.closest('.order-select-trigger');
    if (!trigger) return;
    const { key } = event;
    if (!active) {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        open(trigger);
      }
      return;
    }
    const last = menu.children.length - 1;
    const navigation = {
      ArrowDown: Math.min(last, active.index + 1),
      ArrowUp: Math.max(0, active.index - 1),
      Home: 0,
      End: last,
    };
    if (Object.hasOwn(navigation, key)) {
      event.preventDefault();
      highlight(navigation[key]);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      choose(active.index);
    } else if (key === 'Escape' || key === 'Tab') {
      if (key === 'Escape') event.preventDefault();
      close();
    }
  });

  menu.addEventListener('mousedown', event => event.preventDefault());
  document.addEventListener('pointerdown', ({ target }) => {
    if (active && !active.trigger.contains(target) && !menu.contains(target)) close();
  });
  document.addEventListener('focusin', ({ target }) => {
    if (active && target !== active.trigger && !menu.contains(target)) close();
  });
  document.addEventListener('scroll', event => {
    if (event.target !== menu) placeMenu();
  }, { capture: true, passive: true });
  window.addEventListener('resize', placeMenu);
  return close;
}
