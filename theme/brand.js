// Reusable UI runtime for CodePawl sites. Import directly or inline via `<!--brand:js-->` in build.mjs.

let toastStackElement;
let toastPaused = false;
const activeToastEntries = [];

function removeToastEntry(entry) {
  if (!entry || entry.removed) return;
  entry.removed = true;
  clearTimeout(entry.timer);
  const entryIndex = activeToastEntries.indexOf(entry);
  if (entryIndex !== -1) activeToastEntries.splice(entryIndex, 1);
  entry.element.dataset.open = 'false';
  setTimeout(() => {
    entry.element.remove();
  }, 240);
}

function scheduleToastDismiss(entry) {
  clearTimeout(entry.timer);
  entry.startedAt = Date.now();
  entry.timer = setTimeout(() => removeToastEntry(entry), entry.remaining);
}

function ensureToastStack() {
  if (!toastStackElement) {
    toastStackElement = document.createElement('div');
    toastStackElement.id = 'brand-toast-stack';
    toastStackElement.className = 'brand-toast-stack';
    toastStackElement.setAttribute('aria-live', 'polite');
    toastStackElement.addEventListener('pointerenter', () => {
      toastPaused = true;
      activeToastEntries.forEach((entry) => {
        clearTimeout(entry.timer);
        entry.remaining = Math.max(400, entry.remaining - (Date.now() - entry.startedAt));
      });
    });
    toastStackElement.addEventListener('pointerleave', () => {
      toastPaused = false;
      activeToastEntries.forEach((entry) => scheduleToastDismiss(entry));
    });
    document.body.append(toastStackElement);
  }
  return toastStackElement;
}

export function showBrandToast(message, toastOptions = {}) {
  const stack = ensureToastStack();
  const optionsObject = typeof toastOptions === 'object' && toastOptions !== null ? toastOptions : {};
  const actionLabel = optionsObject.actionLabel || '';
  const onAction = typeof optionsObject.onAction === 'function' ? optionsObject.onAction : null;
  const duration = Number(optionsObject.duration || (actionLabel ? 3800 : 2200));

  while (activeToastEntries.length >= 3) {
    removeToastEntry(activeToastEntries[0]);
  }

  const toastItem = document.createElement('div');
  toastItem.className = 'brand-toast-item brand-glass';
  toastItem.setAttribute('role', 'status');
  toastItem.dataset.open = 'false';

  const messageSpan = document.createElement('span');
  messageSpan.className = 'brand-toast-msg';
  messageSpan.textContent = message;
  toastItem.append(messageSpan);

  const entry = {
    element: toastItem,
    remaining: duration,
    startedAt: Date.now(),
    timer: null,
    removed: false,
  };

  if (actionLabel) {
    const actionButton = document.createElement('button');
    actionButton.className = 'brand-toast-action';
    actionButton.type = 'button';
    actionButton.textContent = actionLabel;
    actionButton.addEventListener('click', () => {
      if (onAction) onAction();
      removeToastEntry(entry);
    });
    toastItem.append(actionButton);
  }

  stack.append(toastItem);
  activeToastEntries.push(entry);
  requestAnimationFrame(() => {
    toastItem.dataset.open = 'true';
  });
  if (!toastPaused) {
    scheduleToastDismiss(entry);
  }
}

export function copyBrandText(value) {
  if (!navigator.clipboard) {
    showBrandToast(value);
    return;
  }
  navigator.clipboard.writeText(value).then(
    () => showBrandToast('Copied ' + value),
    () => showBrandToast(value),
  );
}

export function syncRangeFill(range) {
  if (!range) return;
  const min = Number(range.min || 0);
  const max = Number(range.max || 100);
  const currentValue = Number(range.value || 0);
  const ratio = max > min ? (currentValue - min) / (max - min) : 0;
  const pct = Math.min(100, Math.max(0, ratio * 100));
  range.style.setProperty('--fill', pct.toFixed(2) + '%');
}

export function openBrandModal(modal) {
  if (!modal) return;
  modal._returnFocus = document.activeElement;
  modal.removeAttribute('inert');
  modal.dataset.open = 'true';
  const target = modal.querySelector('.brand-icon-close, button, input, [tabindex]');
  if (target) {
    requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }
}

export function closeBrandModal(modal) {
  if (!modal) return;
  modal.dataset.open = 'false';
  modal.setAttribute('inert', '');
  if (modal._returnFocus && typeof modal._returnFocus.focus === 'function') {
    modal._returnFocus.focus({ preventScroll: true });
  }
}

let openedScrollY = 0;
function closeDropdown(drop) {
  const trigger = drop.querySelector('[data-dropdown-trigger]');
  const menu = drop._brandMenu || drop.querySelector('.brand-menu');
  if (trigger) trigger.setAttribute('aria-expanded', 'false');
  if (menu && menu.dataset.open === 'true') {
    menu.dataset.open = 'false';
    menu.style.visibility = 'hidden';
    menu.setAttribute('inert', '');
  }
}

export function closeAllDropdowns(except) {
  document.querySelectorAll('[data-dropdown]').forEach((drop) => {
    if (drop !== except) closeDropdown(drop);
  });
  document.querySelectorAll('[data-context-menu][data-open="true"]').forEach((menu) => {
    if (menu !== except) closeContextMenu(menu);
  });
}

const activeTickerFrames = new Map();

function formatTickerNumber(numberValue, decimals, prefix, suffix) {
  const formatted = numberValue.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return prefix + formatted + suffix;
}

export function animateBrandTicker(element) {
  if (!element) return;
  const existingFrame = activeTickerFrames.get(element);
  if (existingFrame) {
    cancelAnimationFrame(existingFrame);
    activeTickerFrames.delete(element);
  }
  const target = Number(element.dataset.ticker || 0);
  const decimals = Number(element.dataset.decimals || 0);
  const duration = Math.max(180, Number(element.dataset.duration || 680));
  const prefix = element.dataset.prefix || '';
  const suffix = element.dataset.suffix || '';
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || document.hidden) {
    element.textContent = formatTickerNumber(target, decimals, prefix, suffix);
    return;
  }
  const startValue = Number(element.dataset.tickerFrom || 0);
  const startedAt = performance.now();
  function step(now) {
    if (document.hidden) {
      element.textContent = formatTickerNumber(target, decimals, prefix, suffix);
      activeTickerFrames.delete(element);
      return;
    }
    const elapsed = now - startedAt;
    const progress = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = startValue + (target - startValue) * eased;
    element.textContent = formatTickerNumber(progress >= 1 ? target : current, decimals, prefix, suffix);
    if (progress < 1) {
      const nextFrame = requestAnimationFrame(step);
      activeTickerFrames.set(element, nextFrame);
    } else {
      activeTickerFrames.delete(element);
    }
  }
  const firstFrame = requestAnimationFrame(step);
  activeTickerFrames.set(element, firstFrame);
}

export function triggerBrandReveal(element) {
  if (!element) return;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    element.dataset.revealed = 'true';
    return;
  }
  element.dataset.revealed = 'false';
  element.getBoundingClientRect();
  requestAnimationFrame(() => {
    element.dataset.revealed = 'true';
  });
}

export function showBrandApproval(slotElement, visible = true, resetDecision = true) {
  if (!slotElement) return;
  if (visible && resetDecision) {
    const approvalBar = slotElement.querySelector('[data-approval]');
    if (approvalBar) {
      approvalBar.dataset.decision = 'pending';
    }
  }
  slotElement.dataset.visible = String(Boolean(visible));
  const inner = slotElement.querySelector('.brand-approval-slot-inner');
  if (inner) {
    if (visible) {
      inner.removeAttribute('inert');
    } else {
      inner.setAttribute('inert', '');
    }
  }
}

export function openBrandDrawer(drawerBackdrop) {
  if (!drawerBackdrop) return;
  drawerBackdrop._returnFocus = document.activeElement;
  drawerBackdrop.removeAttribute('inert');
  drawerBackdrop.dataset.open = 'true';
  const focusTarget = drawerBackdrop.querySelector('.brand-icon-close, button, input, [tabindex]');
  if (focusTarget) {
    requestAnimationFrame(() => focusTarget.focus({ preventScroll: true }));
  }
}

export function closeBrandDrawer(drawerBackdrop) {
  if (!drawerBackdrop) return;
  drawerBackdrop.dataset.open = 'false';
  drawerBackdrop.setAttribute('inert', '');
  if (drawerBackdrop._returnFocus && typeof drawerBackdrop._returnFocus.focus === 'function') {
    drawerBackdrop._returnFocus.focus({ preventScroll: true });
  }
}

export function openBrandCommandPalette(paletteBackdrop) {
  if (!paletteBackdrop) return;
  closeAllDropdowns(null);
  paletteBackdrop._returnFocus = document.activeElement;
  paletteBackdrop.removeAttribute('inert');
  paletteBackdrop.dataset.open = 'true';
  const searchInput = paletteBackdrop.querySelector('.brand-cmdk-input');
  if (searchInput) {
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    requestAnimationFrame(() => searchInput.focus({ preventScroll: true }));
  }
}

export function closeBrandCommandPalette(paletteBackdrop) {
  if (!paletteBackdrop) return;
  paletteBackdrop.dataset.open = 'false';
  paletteBackdrop.setAttribute('inert', '');
  if (paletteBackdrop._returnFocus && typeof paletteBackdrop._returnFocus.focus === 'function') {
    paletteBackdrop._returnFocus.focus({ preventScroll: true });
  }
}

export function openBrandShortcuts(shortcutsBackdrop) {
  if (!shortcutsBackdrop) return;
  closeAllDropdowns(null);
  shortcutsBackdrop._returnFocus = document.activeElement;
  shortcutsBackdrop.removeAttribute('inert');
  shortcutsBackdrop.dataset.open = 'true';
  const focusTarget = shortcutsBackdrop.querySelector('.brand-icon-close, button, [tabindex]');
  if (focusTarget) {
    requestAnimationFrame(() => focusTarget.focus({ preventScroll: true }));
  }
}

export function closeBrandShortcuts(shortcutsBackdrop) {
  if (!shortcutsBackdrop) return;
  shortcutsBackdrop.dataset.open = 'false';
  shortcutsBackdrop.setAttribute('inert', '');
  if (shortcutsBackdrop._returnFocus && typeof shortcutsBackdrop._returnFocus.focus === 'function') {
    shortcutsBackdrop._returnFocus.focus({ preventScroll: true });
  }
}

function trapOverlayFocus(container, event) {
  const focusables = Array.from(
    container.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'),
  ).filter((candidate) => {
    if (candidate.hidden || candidate.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
    const style = getComputedStyle(candidate);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return candidate.getClientRects().length > 0;
  });
  if (focusables.length === 0) return;
  const firstFocusable = focusables[0];
  const lastFocusable = focusables[focusables.length - 1];
  const activeElement = document.activeElement;
  if (!container.contains(activeElement)) {
    event.preventDefault();
    (event.shiftKey ? lastFocusable : firstFocusable).focus();
    return;
  }
  if (event.shiftKey && activeElement === firstFocusable) {
    event.preventDefault();
    lastFocusable.focus();
  } else if (!event.shiftKey && activeElement === lastFocusable) {
    event.preventDefault();
    firstFocusable.focus();
  }
}

export function setBrandRingProgress(ringElement, percentValue) {
  if (!ringElement) return;
  const clampedPercent = Math.min(100, Math.max(0, Number(percentValue || 0)));
  const progressCircle = ringElement.querySelector('.brand-ring-fill');
  const valueLabel = ringElement.querySelector('.brand-ring-value');
  if (progressCircle) {
    const radius = Number(progressCircle.getAttribute('r') || 21);
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - clampedPercent / 100);
    progressCircle.style.strokeDasharray = circumference.toFixed(2);
    progressCircle.style.strokeDashoffset = dashOffset.toFixed(2);
  }
  if (valueLabel) {
    valueLabel.textContent = Math.round(clampedPercent) + '%';
  }
}

export function triggerBrandBlurIn(container) {
  if (!container) return;
  const blurItems = Array.from(container.matches('[data-blur-in]') ? [container] : container.querySelectorAll('[data-blur-in]'));
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    blurItems.forEach((blurItem) => {
      blurItem.style.transitionDelay = '0ms';
      blurItem.dataset.entered = 'true';
    });
    return;
  }
  blurItems.forEach((blurItem) => {
    blurItem.style.transitionDelay = '0ms';
    blurItem.dataset.entered = 'false';
  });
  if (blurItems[0]) blurItems[0].getBoundingClientRect();
  requestAnimationFrame(() => {
    blurItems.forEach((blurItem, itemIndex) => {
      blurItem.style.transitionDelay = itemIndex * 70 + 'ms';
      blurItem.dataset.entered = 'true';
    });
  });
}

function closeContextMenu(menu) {
  if (!menu) return;
  if (menu.dataset.open === 'true') {
    menu.dataset.open = 'false';
    menu.setAttribute('inert', '');
    clearTimeout(menu._restoreTimer);
    const homeParent = menu._homeParent;
    menu._restoreTimer = setTimeout(() => {
      if (menu.dataset.open !== 'true' && homeParent && menu.parentElement === document.body) {
        homeParent.append(menu);
        menu.classList.remove('brand');
        delete menu.dataset.theme;
      }
    }, 240);
  }
}

function openContextMenuAt(menu, clientLeft, clientTop, anchorElement) {
  if (!menu) return;
  closeAllDropdowns(menu);
  clearTimeout(menu._restoreTimer);
  openedScrollY = window.scrollY;
  if (!menu._homeParent) menu._homeParent = menu.parentElement;
  const scopedTheme = (anchorElement || menu).closest('[data-theme]');
  if (scopedTheme && scopedTheme !== document.documentElement) {
    menu.classList.add('brand');
    menu.dataset.theme = scopedTheme.dataset.theme;
  } else {
    menu.classList.remove('brand');
    delete menu.dataset.theme;
  }
  if (menu.parentElement !== document.body) document.body.append(menu);
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = document.documentElement.clientHeight;
  const maxWidth = Math.max(204, viewportWidth - 24);
  menu.style.position = 'fixed';
  menu.style.right = 'auto';
  menu.style.bottom = 'auto';
  menu.style.width = '';
  menu.style.minWidth = '204px';
  menu.style.maxWidth = maxWidth + 'px';
  const menuWidth = Math.max(menu.offsetWidth || 204, 204);
  const menuHeight = Math.max(menu.offsetHeight || 160, 120);
  const placeLeft = Math.min(Math.max(12, Math.round(clientLeft)), Math.max(12, viewportWidth - menuWidth - 12));
  const placeTop = Math.min(Math.max(12, Math.round(clientTop)), Math.max(12, viewportHeight - menuHeight - 12));
  menu.style.left = placeLeft + 'px';
  menu.style.top = placeTop + 'px';
  menu.dataset.open = 'true';
  menu.removeAttribute('inert');
  const firstItem = menu.querySelector('.brand-menu-item');
  if (firstItem) requestAnimationFrame(() => firstItem.focus({ preventScroll: true }));
}

function positionTabIndicator(tabList) {
  if (!tabList) return;
  const indicator = tabList.querySelector('.brand-tab-indicator');
  const activeTab = tabList.querySelector('.brand-tab[aria-selected="true"]');
  if (!indicator || !activeTab) return;
  const x = activeTab.offsetLeft;
  const w = Math.max(1, activeTab.offsetWidth);
  indicator.style.transform = 'translateX(' + x + 'px) scaleX(' + w + ')';
}

let tooltipEl;
let tooltipTimer;
let lastTooltipClosedAt = 0;
let activeTooltipTrigger = null;

function ensureTooltip() {
  if (!tooltipEl) {
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'brand-tooltip brand-glass';
    tooltipEl.setAttribute('role', 'tooltip');
    tooltipEl.dataset.open = 'false';
    document.body.append(tooltipEl);
  }
  return tooltipEl;
}

function showTooltipFor(trigger) {
  const text = trigger.dataset.tooltip;
  if (!text) return;
  clearTimeout(tooltipTimer);
  const tip = ensureTooltip();
  activeTooltipTrigger = trigger;
  const instant = Date.now() - lastTooltipClosedAt < 350;
  tip.dataset.instant = String(instant);
  tip.textContent = text;
  const delay = instant ? 0 : 120;
  tooltipTimer = setTimeout(() => {
    if (activeTooltipTrigger !== trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const w = tip.offsetWidth || 120;
    const h = tip.offsetHeight || 28;
    const placeBelow = rect.top < h + 16;
    const left = Math.min(Math.max(12, Math.round(rect.left + rect.width / 2 - w / 2)), Math.max(12, vw - w - 12));
    const top = placeBelow ? Math.round(rect.bottom + 8) : Math.round(rect.top - h - 8);
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
    tip.dataset.open = 'true';
  }, delay);
}

function hideTooltip() {
  clearTimeout(tooltipTimer);
  activeTooltipTrigger = null;
  if (tooltipEl && tooltipEl.dataset.open === 'true') {
    tooltipEl.dataset.open = 'false';
    lastTooltipClosedAt = Date.now();
  }
}

let globalsBound = false;
function bindGlobals() {
  if (globalsBound) return;
  globalsBound = true;
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-dropdown]') && !event.target.closest('.brand-menu[data-open="true"]')) {
      closeAllDropdowns(null);
    }
    const modalBackdrop = event.target.closest('.brand-modal-backdrop[data-open="true"]');
    if (modalBackdrop && event.target === modalBackdrop) {
      closeBrandModal(modalBackdrop);
    }
    const drawerBackdrop = event.target.closest('.brand-drawer-backdrop[data-open="true"]');
    if (drawerBackdrop && event.target === drawerBackdrop) {
      closeBrandDrawer(drawerBackdrop);
    }
    const paletteBackdrop = event.target.closest('.brand-cmdk-backdrop[data-open="true"]');
    if (paletteBackdrop && event.target === paletteBackdrop) {
      closeBrandCommandPalette(paletteBackdrop);
    }
    const shortcutsBackdrop = event.target.closest('.brand-shortcuts-backdrop[data-open="true"]');
    if (shortcutsBackdrop && event.target === shortcutsBackdrop) {
      closeBrandShortcuts(shortcutsBackdrop);
    }
  });
  window.addEventListener(
    'scroll',
    () => {
      if (Math.abs(window.scrollY - openedScrollY) > 24) closeAllDropdowns(null);
      hideTooltip();
    },
    { passive: true },
  );
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      const palette = document.querySelector('[data-cmdk]');
      if (palette) {
        event.preventDefault();
        if (palette.dataset.open === 'true') {
          closeBrandCommandPalette(palette);
        } else {
          openBrandCommandPalette(palette);
        }
        return;
      }
    }
    if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      const isEditable = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable);
      if (!isEditable) {
        const shortcuts = document.querySelector('[data-shortcuts]');
        if (shortcuts) {
          event.preventDefault();
          if (shortcuts.dataset.open === 'true') {
            closeBrandShortcuts(shortcuts);
          } else {
            openBrandShortcuts(shortcuts);
          }
          return;
        }
      }
    }
    if (event.key === 'Tab') {
      const activeOverlay =
        document.querySelector('.brand-shortcuts-backdrop[data-open="true"]') ||
        document.querySelector('.brand-cmdk-backdrop[data-open="true"]') ||
        document.querySelector('.brand-drawer-backdrop[data-open="true"]') ||
        document.querySelector('.brand-modal-backdrop[data-open="true"]');
      if (activeOverlay) trapOverlayFocus(activeOverlay, event);
    }
    if (event.key === 'Escape') {
      closeAllDropdowns(null);
      hideTooltip();
      document.querySelectorAll('.brand-shortcuts-backdrop[data-open="true"]').forEach((shortcuts) => closeBrandShortcuts(shortcuts));
      document.querySelectorAll('.brand-cmdk-backdrop[data-open="true"]').forEach((palette) => closeBrandCommandPalette(palette));
      document.querySelectorAll('.brand-modal-backdrop[data-open="true"]').forEach((modal) => closeBrandModal(modal));
      document.querySelectorAll('.brand-drawer-backdrop[data-open="true"]').forEach((drawer) => closeBrandDrawer(drawer));
    }
  });
  window.addEventListener('resize', () => {
    document.querySelectorAll('.brand-tabs').forEach((list) => positionTabIndicator(list));
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      activeTickerFrames.forEach((frameHandle, targetElement) => {
        cancelAnimationFrame(frameHandle);
        activeTickerFrames.delete(targetElement);
      });
    } else {
      document.querySelectorAll('.brand-tabs').forEach((list) => positionTabIndicator(list));
    }
  });
}

/**
 * Settings dialog (.brand-settings[data-brand-settings]): shows one .brand-settings-section at a time,
 * picked by the URL hash, and marks its .brand-settings-link with aria-current="page". A hash that
 * names something inside a section opens that section. Under 640px the list and the section take
 * turns (data-view="list" | "panel"); [data-settings-back] goes back to the list. Each change fires
 * a "brand-settings:change" event on the root with { detail: { id } }.
 */
export function initBrandSettings(settingsRoot) {
  if (!settingsRoot || settingsRoot.dataset.brandBound === '1') return;
  settingsRoot.dataset.brandBound = '1';
  const sections = Array.from(settingsRoot.querySelectorAll('.brand-settings-section[id]'));
  const links = Array.from(settingsRoot.querySelectorAll('.brand-settings-link[href^="#"]'));
  if (sections.length === 0) return;
  const narrow = window.matchMedia('(max-width: 639px)');
  let currentId = '';

  const sectionFor = (hash) => {
    const id = decodeURIComponent(hash.replace(/^#/, ''));
    if (!id) return null;
    const direct = sections.find((section) => section.id === id);
    if (direct) return direct;
    const target = document.getElementById(id);
    return target ? sections.find((section) => section.contains(target)) ?? null : null;
  };

  const select = (section, { focus = false } = {}) => {
    currentId = section.id;
    for (const item of sections) item.hidden = item !== section;
    for (const link of links) {
      if (link.getAttribute('href') === '#' + section.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    settingsRoot.dataset.view = 'panel';
    const panel = section.closest('.brand-settings-panel');
    if (panel) panel.scrollTop = 0;
    if (focus) {
      if (!section.hasAttribute('tabindex')) section.setAttribute('tabindex', '-1');
      section.focus({ preventScroll: true });
    }
    settingsRoot.dispatchEvent(new CustomEvent('brand-settings:change', { bubbles: true, detail: { id: section.id } }));
  };

  const showList = () => {
    settingsRoot.dataset.view = 'list';
  };

  const fromHash = (focus) => {
    const section = sectionFor(location.hash);
    if (section) {
      select(section, { focus });
      return;
    }
    if (narrow.matches) {
      showList();
      return;
    }
    const fallback = sections.find((item) => item.id === settingsRoot.dataset.defaultSection) ?? sections[0];
    select(fallback);
  };

  window.addEventListener('hashchange', () => fromHash(true));
  for (const link of links) {
    // The same link again: the hash does not change, so no hashchange fires.
    link.addEventListener('click', () => {
      if (link.getAttribute('href') === '#' + currentId && location.hash === '#' + currentId) {
        const section = sections.find((item) => item.id === currentId);
        if (section) select(section, { focus: true });
      }
    });
  }
  settingsRoot.querySelectorAll('[data-settings-back]').forEach((back) => {
    back.addEventListener('click', (event) => {
      event.preventDefault();
      history.pushState(null, '', location.pathname + location.search);
      showList();
      links.find((link) => link.getAttribute('href') === '#' + currentId)?.focus();
    });
  });
  fromHash(false);
}

const SELECT_CHEVRON = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8l4 4 4-4"/></svg>';
const SELECT_CHECK = '<svg class="brand-menu-check" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7"/></svg>';
const selectPrototype = typeof HTMLSelectElement === 'undefined' ? null : HTMLSelectElement.prototype;
const nativeSelectValue = selectPrototype && Object.getOwnPropertyDescriptor(selectPrototype, 'value');
const nativeSelectIndex = selectPrototype && Object.getOwnPropertyDescriptor(selectPrototype, 'selectedIndex');

// Turns a native <select> into the brand dropdown. The <select> stays in the page, hidden, and keeps its value,
// its form role and its change events, so code that reads or sets select.value keeps working.
export function brandSelect(select) {
  if (select._brandProxy) return select._brandProxy;
  const wrapper = document.createElement('div');
  wrapper.className = 'brand-select-proxy';
  const drop = document.createElement('div');
  drop.className = 'brand-dropdown full';
  drop.dataset.dropdown = 'select';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'brand-select-trigger';
  trigger.dataset.dropdownTrigger = '';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  const valueNode = document.createElement('span');
  valueNode.dataset.dropdownValue = '';
  trigger.append(valueNode);
  trigger.insertAdjacentHTML('beforeend', SELECT_CHEVRON);
  const menu = document.createElement('div');
  menu.className = 'brand-menu';
  menu.setAttribute('role', 'listbox');
  drop.append(trigger, menu);
  if (select.parentNode) select.parentNode.insertBefore(wrapper, select);
  wrapper.append(select, drop);
  select.hidden = true;
  select.tabIndex = -1;
  for (const name of ['id', 'aria-label', 'aria-labelledby', 'title']) {
    const value = select.getAttribute(name);
    if (value && name !== 'id') trigger.setAttribute(name, value);
  }
  if (select.id) {
    const label = document.querySelector('label[for="' + CSS.escape(select.id) + '"]');
    if (label) {
      if (!label.id) label.id = select.id + '-label';
      trigger.setAttribute('aria-labelledby', label.id);
      label.addEventListener('click', (event) => {
        event.preventDefault();
        trigger.focus();
      });
    }
  }

  function syncLabel() {
    const chosen = select.options[select.selectedIndex];
    valueNode.textContent = chosen ? chosen.textContent : '';
    trigger.disabled = select.disabled;
  }
  function buildItems() {
    menu.replaceChildren();
    for (const option of select.options) {
      if (option.hidden) continue;
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'brand-menu-item';
      item.setAttribute('role', 'option');
      item.tabIndex = -1;
      item.disabled = option.disabled;
      item.dataset.optionValue = option.value;
      item.setAttribute('aria-selected', String(option.selected));
      const text = document.createElement('span');
      text.textContent = option.textContent;
      item.append(text);
      item.insertAdjacentHTML('beforeend', SELECT_CHECK);
      menu.append(item);
    }
  }

  Object.defineProperty(select, 'value', {
    configurable: true,
    get() { return nativeSelectValue.get.call(this); },
    set(value) { nativeSelectValue.set.call(this, value); syncLabel(); },
  });
  Object.defineProperty(select, 'selectedIndex', {
    configurable: true,
    get() { return nativeSelectIndex.get.call(this); },
    set(value) { nativeSelectIndex.set.call(this, value); syncLabel(); },
  });
  select.focus = (options) => trigger.focus(options);
  new MutationObserver(syncLabel).observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'selected'] });
  select.addEventListener('change', syncLabel);

  drop._beforeOpen = buildItems;
  drop._onSelect = (item) => {
    const value = item.dataset.optionValue;
    if (nativeSelectValue.get.call(select) === value) return;
    nativeSelectValue.set.call(select, value);
    syncLabel();
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
  };
  buildItems();
  syncLabel();
  select._brandProxy = wrapper;
  bindDropdown(drop);
  return wrapper;
}

// A dropdown portals its menu to <body>; when its own markup leaves the page, the menu must go too.
function dropOrphanMenus() {
  document.querySelectorAll('body > .brand-menu').forEach((menu) => {
    if (menu._brandDrop && !menu._brandDrop.isConnected) menu.remove();
  });
}

export function initBrandUI(root = document) {
  bindGlobals();

  root.querySelectorAll('[data-brand-settings]').forEach((settingsRoot) => initBrandSettings(settingsRoot));

  root.querySelectorAll('select.brand-select, select.brand-input').forEach((select) => {
    if (!select.hasAttribute('data-native')) brandSelect(select);
  });

  root.querySelectorAll('[data-dropdown]').forEach(bindDropdown);
  initBrandExtras(root);
}

function bindDropdown(drop) {
  {
    if (drop.dataset.brandBound === '1') return;
    drop.dataset.brandBound = '1';
    const mode = drop.dataset.dropdown;
    const trigger = drop.querySelector('[data-dropdown-trigger]');
    const menu = drop.querySelector('.brand-menu');
    const valueNode = drop.querySelector('[data-dropdown-value]');
    const menuItems = () => Array.from(menu.querySelectorAll('.brand-menu-item:not([hidden]):not(:disabled)'));
    if (!trigger || !menu) return;
    drop._brandMenu = menu;
    menu._brandDrop = drop;
    menu.style.position = 'fixed';
    menu.style.left = '-9999px';
    menu.style.top = '-9999px';
    if (menu.parentElement !== document.body) document.body.append(menu);

    // Read the wish to open upward once: positionMenu toggles the same class, and a hidden trigger would clear it for good.
    const wantUp = menu.classList.contains('open-up');

    function positionMenu() {
      const rect = trigger.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const isFull = drop.classList.contains('full');
      const alignRight = menu.classList.contains('align-right');
      const maxW = Math.max(0, vw - 24);
      menu.style.position = 'fixed';
      menu.style.maxWidth = maxW + 'px';
      if (isFull) {
        // Include the checkmark and menu padding even when the trigger is narrower.
        menu.style.minWidth = Math.min(Math.ceil(rect.width), maxW) + 'px';
        menu.style.width = 'max-content';
      } else {
        menu.style.width = '';
        menu.style.minWidth = Math.min(Math.max(204, Math.round(rect.width)), maxW) + 'px';
      }
      // Measure with only the top and left edges pinned: a right edge from CSS (align-right) or a bottom edge (open-up) would stretch it.
      menu.style.top = '0px';
      menu.style.bottom = 'auto';
      menu.style.left = '0px';
      menu.style.right = 'auto';
      const menuH = Math.max(menu.offsetHeight || 180, 120);
      const menuW = menu.offsetWidth;
      const spaceAbove = rect.top - 12;
      const spaceBelow = vh - rect.bottom - 12;
      const openUp = wantUp ? spaceAbove >= menuH || spaceAbove > spaceBelow : spaceBelow < menuH && spaceAbove > spaceBelow;
      menu.classList.toggle('open-up', openUp);
      const targetLeft = isFull ? rect.left : alignRight ? rect.right - menuW : rect.left;
      menu.style.right = 'auto';
      menu.style.left = Math.min(Math.max(12, Math.round(targetLeft)), Math.max(12, vw - menuW - 12)) + 'px';
      if (openUp) {
        menu.style.top = 'auto';
        menu.style.bottom = Math.min(Math.max(12, Math.round(vh - rect.top + 6)), Math.max(12, vh - menuH - 12)) + 'px';
      } else {
        menu.style.bottom = 'auto';
        menu.style.top = Math.min(Math.max(12, Math.round(rect.bottom + 6)), Math.max(12, vh - menuH - 12)) + 'px';
      }
    }

    function setOpen(open) {
      clearTimeout(drop._restoreTimer);
      if (open) {
        closeAllDropdowns(drop);
        openedScrollY = window.scrollY;
        const scopedTheme = drop.closest('[data-theme]');
        if (scopedTheme && scopedTheme !== document.documentElement) {
          menu.classList.add('brand');
          menu.dataset.theme = scopedTheme.dataset.theme;
        } else {
          menu.classList.remove('brand');
          delete menu.dataset.theme;
        }
        dropOrphanMenus();
        if (drop._beforeOpen) drop._beforeOpen();
        if (menu.parentElement !== document.body) document.body.append(menu);
        positionMenu();
        trigger.setAttribute('aria-expanded', 'true');
        menu.style.visibility = '';
        menu.dataset.open = 'true';
        menu.removeAttribute('inert');
        const items = menuItems();
        const current = items.find((item) => item.getAttribute('aria-selected') === 'true') || items[0];
        if (current) requestAnimationFrame(() => current.focus({ preventScroll: true }));
      } else {
        closeDropdown(drop);
      }
    }

    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      setOpen(menu.dataset.open !== 'true');
    });

    // Delegated, so items added or rebuilt after binding behave the same.
    menu.addEventListener('click', (event) => {
      const item = event.target.closest('.brand-menu-item');
      if (!item || !menu.contains(item) || item.disabled) return;
      if (mode === 'select') {
        menuItems().forEach((option) => option.setAttribute('aria-selected', String(option === item)));
        if (drop._onSelect) {
          drop._onSelect(item);
        } else {
          if (valueNode && item.dataset.value) valueNode.textContent = item.dataset.value;
          showBrandToast('Selected ' + (item.dataset.value || item.textContent.trim()));
        }
      } else if (item.dataset.toast) {
        showBrandToast(item.dataset.toast);
      }
      setOpen(false);
      trigger.focus({ preventScroll: true });
    });

    menu.addEventListener('keydown', (event) => {
      const item = event.target.closest('.brand-menu-item');
      if (!item) return;
      const items = menuItems();
      const index = items.indexOf(item);
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.focus({ preventScroll: true });
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[(index + 1) % items.length].focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length].focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[0].focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1].focus();
      }
    });
  }
}

function initBrandExtras(root) {

  root.querySelectorAll('.brand-tabs').forEach((list) => {
    positionTabIndicator(list);
    if (list.dataset.brandBound === '1') return;
    list.dataset.brandBound = '1';
    const panel = list.dataset.tabPanel ? document.getElementById(list.dataset.tabPanel) : null;
    list.querySelectorAll('.brand-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        list.querySelectorAll('.brand-tab').forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
        positionTabIndicator(list);
        if (panel && tab.dataset.tabText) {
          panel.classList.add('is-switching');
          requestAnimationFrame(() => {
            panel.textContent = tab.dataset.tabText;
            requestAnimationFrame(() => panel.classList.remove('is-switching'));
          });
        }
      });
    });
  });

  root.querySelectorAll('[data-glow]').forEach((surface) => {
    if (surface.dataset.brandGlowBound === '1') return;
    surface.dataset.brandGlowBound = '1';
    surface.addEventListener('pointermove', (event) => {
      const rect = surface.getBoundingClientRect();
      surface.style.setProperty('--mx', Math.round(event.clientX - rect.left) + 'px');
      surface.style.setProperty('--my', Math.round(event.clientY - rect.top) + 'px');
    });
  });

  root.querySelectorAll('.brand-range').forEach((range) => {
    syncRangeFill(range);
    if (range.dataset.brandBound === '1') return;
    range.dataset.brandBound = '1';
    range.addEventListener('input', () => syncRangeFill(range));
  });

  root.querySelectorAll('[data-accordion-trigger]').forEach((trigger) => {
    if (trigger.dataset.brandBound === '1') return;
    trigger.dataset.brandBound = '1';
    const item = trigger.closest('.brand-accordion-item');
    trigger.addEventListener('click', () => {
      const open = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!open));
      if (item) item.dataset.open = String(!open);
    });
  });

  root.querySelectorAll('[data-modal-open]').forEach((button) => {
    if (button.dataset.brandBound === '1') return;
    button.dataset.brandBound = '1';
    button.addEventListener('click', () => {
      openBrandModal(document.getElementById(button.dataset.modalOpen));
    });
  });

  root.querySelectorAll('[data-modal-close]').forEach((button) => {
    if (button.dataset.brandBound === '1') return;
    button.dataset.brandBound = '1';
    button.addEventListener('click', () => {
      closeBrandModal(button.closest('.brand-modal-backdrop'));
    });
  });

  root.querySelectorAll('[data-tooltip]').forEach((trigger) => {
    if (trigger.dataset.brandTooltipBound === '1') return;
    trigger.dataset.brandTooltipBound = '1';
    trigger.addEventListener('pointerenter', () => showTooltipFor(trigger));
    trigger.addEventListener('pointerleave', hideTooltip);
    trigger.addEventListener('focus', () => showTooltipFor(trigger));
    trigger.addEventListener('blur', hideTooltip);
  });

  root.querySelectorAll('[data-toast]').forEach((button) => {
    if (button.dataset.brandToastBound === '1' || button.matches('.brand-menu-item')) return;
    button.dataset.brandToastBound = '1';
    button.addEventListener('click', () => showBrandToast(button.dataset.toast));
  });

  root.querySelectorAll('[data-copy-text]').forEach((button) => {
    if (button.dataset.brandCopyBound === '1') return;
    button.dataset.brandCopyBound = '1';
    button.addEventListener('click', () => copyBrandText(button.dataset.copyText));
  });

  root.querySelectorAll('[data-tool-call]').forEach((toolCard) => {
    if (toolCard.dataset.brandBound === '1') return;
    toolCard.dataset.brandBound = '1';
    const headerButton = toolCard.querySelector('.brand-tool-call-head');
    if (!headerButton) return;
    headerButton.addEventListener('click', () => {
      const currentlyOpen = toolCard.dataset.open === 'true';
      toolCard.dataset.open = String(!currentlyOpen);
      headerButton.setAttribute('aria-expanded', String(!currentlyOpen));
    });
  });

  root.querySelectorAll('[data-approval]').forEach((approvalBar) => {
    if (approvalBar.dataset.brandBound === '1') return;
    approvalBar.dataset.brandBound = '1';
    const summaryNode = approvalBar.querySelector('[data-approval-status]');
    const approveButton = approvalBar.querySelector('[data-approval-action="approve"]');
    const rejectButton = approvalBar.querySelector('[data-approval-action="reject"]');
    const resetButton = approvalBar.querySelector('[data-approval-action="reset"]');
    if (approveButton) {
      approveButton.addEventListener('click', () => {
        approvalBar.dataset.decision = 'approved';
        if (summaryNode) summaryNode.textContent = approveButton.dataset.label || 'Approved';
        showBrandToast('Approved action');
      });
    }
    if (rejectButton) {
      rejectButton.addEventListener('click', () => {
        approvalBar.dataset.decision = 'rejected';
        if (summaryNode) summaryNode.textContent = rejectButton.dataset.label || 'Declined';
        showBrandToast('Action declined');
      });
    }
    if (resetButton) {
      resetButton.addEventListener('click', () => {
        approvalBar.dataset.decision = 'pending';
        if (summaryNode) summaryNode.textContent = '';
      });
    }
  });

  root.querySelectorAll('[data-context-menu]').forEach((contextMenu) => {
    if (contextMenu.dataset.brandBound === '1') return;
    contextMenu.dataset.brandBound = '1';
    const menuItems = Array.from(contextMenu.querySelectorAll('.brand-menu-item'));
    menuItems.forEach((menuItem, itemIndex) => {
      menuItem.addEventListener('click', () => {
        if (menuItem.dataset.toast) showBrandToast(menuItem.dataset.toast);
        closeContextMenu(contextMenu);
      });
      menuItem.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          closeContextMenu(contextMenu);
        } else if (event.key === 'ArrowDown') {
          event.preventDefault();
          menuItems[(itemIndex + 1) % menuItems.length].focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          menuItems[(itemIndex - 1 + menuItems.length) % menuItems.length].focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          menuItems[0].focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          menuItems[menuItems.length - 1].focus();
        }
      });
    });
  });

  root.querySelectorAll('[data-context-target]').forEach((surface) => {
    if (surface.dataset.brandBound === '1') return;
    surface.dataset.brandBound = '1';
    const targetMenu = document.getElementById(surface.dataset.contextTarget);
    if (!targetMenu) return;
    surface.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openContextMenuAt(targetMenu, event.clientX, event.clientY, surface);
    });
  });

  root.querySelectorAll('[data-context-open]').forEach((openButton) => {
    if (openButton.dataset.brandBound === '1') return;
    openButton.dataset.brandBound = '1';
    const targetMenu = document.getElementById(openButton.dataset.contextOpen);
    if (!targetMenu) return;
    openButton.addEventListener('click', (event) => {
      event.stopPropagation();
      const buttonRect = openButton.getBoundingClientRect();
      openContextMenuAt(targetMenu, buttonRect.left, buttonRect.bottom + 6, openButton);
    });
  });

  root.querySelectorAll('[data-ticker]').forEach((tickerElement) => {
    if (tickerElement.dataset.brandBound === '1') return;
    tickerElement.dataset.brandBound = '1';
    if ('IntersectionObserver' in window) {
      const tickerObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            animateBrandTicker(tickerElement);
            tickerObserver.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      tickerObserver.observe(tickerElement);
    } else {
      animateBrandTicker(tickerElement);
    }
  });

  root.querySelectorAll('[data-text-reveal]').forEach((revealElement) => {
    if (revealElement.dataset.brandBound === '1') return;
    revealElement.dataset.brandBound = '1';
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            triggerBrandReveal(revealElement);
            revealObserver.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      revealObserver.observe(revealElement);
    } else {
      triggerBrandReveal(revealElement);
    }
  });

  root.querySelectorAll('[data-drawer-open]').forEach((openButton) => {
    if (openButton.dataset.brandBound === '1') return;
    openButton.dataset.brandBound = '1';
    openButton.addEventListener('click', () => {
      openBrandDrawer(document.getElementById(openButton.dataset.drawerOpen));
    });
  });

  root.querySelectorAll('[data-drawer-close]').forEach((closeButton) => {
    if (closeButton.dataset.brandBound === '1') return;
    closeButton.dataset.brandBound = '1';
    closeButton.addEventListener('click', () => {
      closeBrandDrawer(closeButton.closest('.brand-drawer-backdrop'));
    });
  });

  root.querySelectorAll('.brand-ring').forEach((ringElement) => {
    if (ringElement.dataset.brandBound === '1') return;
    ringElement.dataset.brandBound = '1';
    setBrandRingProgress(ringElement, ringElement.dataset.ringValue || 0);
  });

  root.querySelectorAll('[data-state-button]').forEach((stateButton) => {
    if (stateButton.dataset.brandBound === '1') return;
    stateButton.dataset.brandBound = '1';
    let stateTimer;
    stateButton.addEventListener('click', () => {
      if (stateButton.dataset.state !== 'idle') return;
      clearTimeout(stateTimer);
      stateButton.dataset.state = 'loading';
      const successMessage = stateButton.dataset.stateToast || 'Done';
      stateTimer = setTimeout(() => {
        stateButton.dataset.state = 'success';
        showBrandToast(successMessage);
        stateTimer = setTimeout(() => {
          stateButton.dataset.state = 'idle';
        }, 1300);
      }, document.hidden ? 100 : 850);
    });
  });

  const canMagnetize = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('[data-magnetic]').forEach((magneticElement) => {
    if (magneticElement.dataset.brandMagneticBound === '1' || !canMagnetize) return;
    magneticElement.dataset.brandMagneticBound = '1';
    magneticElement.addEventListener('pointerenter', () => {
      magneticElement.dataset.magneticActive = 'true';
    });
    magneticElement.addEventListener('pointermove', (event) => {
      const targetRect = magneticElement.getBoundingClientRect();
      const normalizedLeft = (event.clientX - (targetRect.left + targetRect.width / 2)) / Math.max(1, targetRect.width / 2);
      const normalizedTop = (event.clientY - (targetRect.top + targetRect.height / 2)) / Math.max(1, targetRect.height / 2);
      const shiftLeft = Math.max(-5, Math.min(5, normalizedLeft * 5));
      const shiftTop = Math.max(-4, Math.min(4, normalizedTop * 4));
      magneticElement.style.setProperty('--mag-x', shiftLeft.toFixed(1) + 'px');
      magneticElement.style.setProperty('--mag-y', shiftTop.toFixed(1) + 'px');
    });
    magneticElement.addEventListener('pointerleave', () => {
      delete magneticElement.dataset.magneticActive;
      magneticElement.style.setProperty('--mag-x', '0px');
      magneticElement.style.setProperty('--mag-y', '0px');
    });
  });

  root.querySelectorAll('[data-blur-group]').forEach((blurContainer) => {
    if (blurContainer.dataset.brandBound === '1') return;
    blurContainer.dataset.brandBound = '1';
    if ('IntersectionObserver' in window) {
      const blurObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            triggerBrandBlurIn(blurContainer);
            blurObserver.disconnect();
          }
        },
        { threshold: 0.2 },
      );
      blurObserver.observe(blurContainer);
    } else {
      triggerBrandBlurIn(blurContainer);
    }
  });

  root.querySelectorAll('[data-avatar-group]').forEach((avatarGroup) => {
    if (avatarGroup.dataset.brandBound === '1') return;
    avatarGroup.dataset.brandBound = '1';
    const toggleButton = avatarGroup.querySelector('[data-avatar-toggle]');
    if (!toggleButton) return;
    const extraAvatars = Array.from(avatarGroup.querySelectorAll('.brand-avatar-extra'));
    const collapsedLabel = toggleButton.dataset.collapsedLabel || toggleButton.textContent.trim();
    toggleButton.addEventListener('click', () => {
      const expanded = avatarGroup.dataset.expanded === 'true';
      const nextExpanded = !expanded;
      avatarGroup.dataset.expanded = String(nextExpanded);
      toggleButton.setAttribute('aria-expanded', String(nextExpanded));
      toggleButton.textContent = nextExpanded ? '-' : collapsedLabel;
      toggleButton.dataset.tooltip = nextExpanded ? 'Collapse stack' : 'Show ' + extraAvatars.length + ' more editors';
      extraAvatars.forEach((extraAvatar) => {
        extraAvatar.setAttribute('aria-hidden', String(!nextExpanded));
      });
    });
  });

  const isApplePlatform = typeof navigator !== 'undefined' && /(Mac|iPhone|iPad)/i.test(navigator.platform || navigator.userAgent || '');
  root.querySelectorAll('[data-mod-key]').forEach((modKeyElement) => {
    modKeyElement.textContent = isApplePlatform ? '\u2318' : 'Ctrl';
  });

  root.querySelectorAll('[data-cmdk-open]').forEach((openButton) => {
    if (openButton.dataset.brandBound === '1') return;
    openButton.dataset.brandBound = '1';
    openButton.addEventListener('click', () => {
      openBrandCommandPalette(document.getElementById(openButton.dataset.cmdkOpen));
    });
  });

  root.querySelectorAll('[data-cmdk-close]').forEach((closeButton) => {
    if (closeButton.dataset.brandBound === '1') return;
    closeButton.dataset.brandBound = '1';
    closeButton.addEventListener('click', () => {
      closeBrandCommandPalette(closeButton.closest('.brand-cmdk-backdrop'));
    });
  });

  root.querySelectorAll('[data-cmdk]').forEach((paletteBackdrop) => {
    if (paletteBackdrop.dataset.brandBound === '1') return;
    paletteBackdrop.dataset.brandBound = '1';
    const searchInput = paletteBackdrop.querySelector('.brand-cmdk-input');
    const items = Array.from(paletteBackdrop.querySelectorAll('.brand-cmdk-item'));
    const groups = Array.from(paletteBackdrop.querySelectorAll('.brand-cmdk-group'));
    const emptyState = paletteBackdrop.querySelector('.brand-cmdk-empty');
    const clearButton = paletteBackdrop.querySelector('[data-cmdk-clear]');
    let selectedIndex = 0;

    function getVisibleItems() {
      return items.filter((item) => !item.hidden);
    }

    function syncActiveItem(nextIndex) {
      const visibleItems = getVisibleItems();
      items.forEach((item) => item.setAttribute('aria-selected', 'false'));
      if (visibleItems.length === 0) {
        selectedIndex = -1;
        return;
      }
      selectedIndex = ((nextIndex % visibleItems.length) + visibleItems.length) % visibleItems.length;
      const targetItem = visibleItems[selectedIndex];
      targetItem.setAttribute('aria-selected', 'true');
      targetItem.scrollIntoView({ block: 'nearest' });
    }

    function filterCommandItems() {
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visibleCount = 0;
      items.forEach((item) => {
        const keywords = (item.dataset.keywords || '') + ' ' + item.textContent;
        const matches = !query || keywords.toLowerCase().includes(query);
        item.hidden = !matches;
        if (matches) visibleCount += 1;
      });
      groups.forEach((groupLabel) => {
        let sibling = groupLabel.nextElementSibling;
        let hasVisibleChild = false;
        while (sibling && !sibling.classList.contains('brand-cmdk-group')) {
          if (sibling.classList.contains('brand-cmdk-item') && !sibling.hidden) {
            hasVisibleChild = true;
            break;
          }
          sibling = sibling.nextElementSibling;
        }
        groupLabel.hidden = !hasVisibleChild;
      });
      if (emptyState) emptyState.hidden = visibleCount > 0;
      syncActiveItem(0);
    }

    function runCommandItem(item) {
      if (!item) return;
      closeBrandCommandPalette(paletteBackdrop);
      if (item.dataset.cmdkScroll) {
        const destination = document.querySelector(item.dataset.cmdkScroll);
        if (destination) destination.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (item.dataset.cmdkClick) {
        const targetButton = document.querySelector(item.dataset.cmdkClick);
        if (targetButton) targetButton.click();
      }
      if (item.dataset.toast) {
        showBrandToast(item.dataset.toast);
      }
    }

    items.forEach((item) => {
      item.addEventListener('click', () => runCommandItem(item));
      item.addEventListener('pointerenter', () => {
        const visibleItems = getVisibleItems();
        const hoveredIndex = visibleItems.indexOf(item);
        if (hoveredIndex !== -1) syncActiveItem(hoveredIndex);
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', filterCommandItems);
      searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          syncActiveItem(selectedIndex + 1);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          syncActiveItem(selectedIndex - 1);
        } else if (event.key === 'Enter') {
          event.preventDefault();
          const visibleItems = getVisibleItems();
          if (visibleItems[selectedIndex]) runCommandItem(visibleItems[selectedIndex]);
        }
      });
    }

    if (clearButton && searchInput) {
      clearButton.addEventListener('click', () => {
        searchInput.value = '';
        filterCommandItems();
        searchInput.focus();
      });
    }
  });

  root.querySelectorAll('[data-look-picker]').forEach((pickerGroup) => {
    if (pickerGroup.dataset.brandBound === '1') return;
    pickerGroup.dataset.brandBound = '1';
    const options = Array.from(pickerGroup.querySelectorAll('.brand-look-option'));
    function selectLook(option) {
      if (!option) return;
      options.forEach((candidate) => candidate.setAttribute('aria-checked', String(candidate === option)));
      const titleNode = option.querySelector('strong');
      const label = titleNode ? titleNode.textContent.trim() : 'Look';
      showBrandToast('Applied look: ' + label);
      pickerGroup.dispatchEvent(new CustomEvent('brand:look-select', { detail: { label } }));
    }
    options.forEach((option, optionIndex) => {
      option.addEventListener('click', () => selectLook(option));
      option.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          const nextOption = options[(optionIndex + 1) % options.length];
          selectLook(nextOption);
          nextOption.focus();
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          const prevOption = options[(optionIndex - 1 + options.length) % options.length];
          selectLook(prevOption);
          prevOption.focus();
        } else if (event.key === '1' || event.key === '2' || event.key === '3') {
          const picked = options[Number(event.key) - 1];
          if (picked) {
            selectLook(picked);
            picked.focus();
          }
        }
      });
    });
  });

  root.querySelectorAll('[data-shortcuts-open]').forEach((openButton) => {
    if (openButton.dataset.brandBound === '1') return;
    openButton.dataset.brandBound = '1';
    openButton.addEventListener('click', () => {
      openBrandShortcuts(document.getElementById(openButton.dataset.shortcutsOpen));
    });
  });

  root.querySelectorAll('[data-shortcuts-close]').forEach((closeButton) => {
    if (closeButton.dataset.brandBound === '1') return;
    closeButton.dataset.brandBound = '1';
    closeButton.addEventListener('click', () => {
      closeBrandShortcuts(closeButton.closest('.brand-shortcuts-backdrop'));
    });
  });
}

if (typeof window !== 'undefined') {
  window.CodePawlBrand = {
    initBrandUI,
    initBrandSettings,
    showBrandToast,
    copyBrandText,
    syncRangeFill,
    openBrandModal,
    closeBrandModal,
    openBrandDrawer,
    closeBrandDrawer,
    openBrandCommandPalette,
    closeBrandCommandPalette,
    openBrandShortcuts,
    closeBrandShortcuts,
    closeAllDropdowns,
    animateBrandTicker,
    triggerBrandReveal,
    showBrandApproval,
    setBrandRingProgress,
    triggerBrandBlurIn,
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initBrandUI(document));
  } else {
    initBrandUI(document);
  }
}
