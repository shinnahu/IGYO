// IGYO — tooltips a page draws itself, for a look that asks for them (its kit sets --ui-tips: own; Survival's does):
// what an element's title says, in the look's own frame and letters, once the pointer has rested on it a moment.
// Windows draws title tooltips itself, and no look can dress those; while the page shows its own, the element's title
// is set aside so Windows' does not show as well, and it is put back when the pointer leaves. Any other look keeps
// Windows' tooltips: nothing here runs for it.
(() => {
  'use strict';
  const root = document.documentElement;
  const DELAY = 550;
  const wanted = () => getComputedStyle(root).getPropertyValue('--ui-tips').trim() === 'own';
  let tip = null, timer = 0, owner = null;

  // Over the page in the browser's own window, a floating piece shows only where the interface says it has one.
  const relayout = () => { const ui = window.IGYO; if (ui && ui.Layout && ui.Layout.queue) ui.Layout.queue(); };

  function putBack() {
    if (owner && owner.dataset.tip != null) {
      if (!owner.hasAttribute('title')) owner.setAttribute('title', owner.dataset.tip);   // (unless it was given a new one meanwhile)
      delete owner.dataset.tip;
    }
    owner = null;
  }

  function hide() {
    clearTimeout(timer);
    timer = 0;
    putBack();
    if (tip && !tip.hidden) { tip.hidden = true; relayout(); }
  }

  function show(el, text) {
    if (!el.isConnected || owner !== el) return;
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 't-tip';
      tip.setAttribute('role', 'tooltip');
      tip.dataset.hit = '6';
      (document.getElementById('overlays') || document.body).append(tip);
    }
    tip.textContent = text;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    let x = r.left + r.width / 2 - t.width / 2;
    let y = r.bottom + 8;
    x = Math.max(6, Math.min(innerWidth - t.width - 6, x));
    if (y + t.height > innerHeight - 6) y = r.top - t.height - 8;
    tip.style.left = Math.round(x) + 'px';
    tip.style.top = Math.round(y) + 'px';
    relayout();
  }

  document.addEventListener('pointerover', (event) => {
    const el = event.target instanceof Element ? event.target.closest('[title]') : null;
    if (!el || el === owner) return;
    hide();
    const text = el.getAttribute('title');
    if (!text || !wanted()) return;
    owner = el;
    el.dataset.tip = text;
    el.removeAttribute('title');
    timer = setTimeout(() => show(el, text), DELAY);
  }, true);
  document.addEventListener('pointerout', (event) => {
    if (owner && !(event.relatedTarget instanceof Node && owner.contains(event.relatedTarget))) hide();
  }, true);
  for (const type of ['pointerdown', 'wheel', 'keydown', 'blur']) window.addEventListener(type, hide, true);
  document.addEventListener('scroll', hide, true);
})();
