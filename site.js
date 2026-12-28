// Small page runtime: fills the <template>, keeps the page in step with its state.
class DCLogic {
  constructor(p) { this.props = p; this.state = {}; }
  setState(s) { Object.assign(this.state, s); if (this._draw) this._draw(); }
}
(function () {
  const get = (path, scope) => path === 'true' ? true : path === 'false' ? false : path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
  const one = /^\s*\{\{\s*([\w.]+)\s*\}\}\s*$/, all = /\{\{\s*([\w.]+)\s*\}\}/g;
  const text = (s, scope) => s.replace(all, (_, p) => { const v = get(p, scope); return v == null ? '' : v; });
  function make(node, scope, out) {
    if (node.nodeType === 3) return out.appendChild(document.createTextNode(text(node.data, scope)));
    if (node.nodeType !== 1) return;
    const tag = node.localName;
    if (tag === 'sc-if') {
      if (get(node.getAttribute('value').match(one)[1], scope)) node.childNodes.forEach((c) => make(c, scope, out));
      else out.appendChild(document.createComment(''));
      return;
    }
    if (tag === 'sc-for') {
      const list = get(node.getAttribute('list').match(one)[1], scope) || [], as = node.getAttribute('as');
      list.forEach((v) => node.childNodes.forEach((c) => make(c, { ...scope, [as]: v }, out)));
      return;
    }
    const el = node.cloneNode(false); el._on = {};
    for (const a of [...node.attributes]) {
      if (!a.value.includes('{{')) continue;
      if (a.name.startsWith('on')) { el.removeAttribute(a.name); el._on[a.name.slice(2)] = get(a.value.match(one)[1], scope); }
      else el.setAttribute(a.name, text(a.value, scope));
    }
    node.childNodes.forEach((c) => make(c, scope, el));
    out.appendChild(el);
  }
  function listen(el, on) {
    el._on = on;
    for (const k in on) {
      const ev = k === 'change' && /^(INPUT|TEXTAREA)$/.test(el.tagName) ? 'input' : k;
      if (!(el._ev = el._ev || {})[ev]) { el._ev[ev] = 1; el.addEventListener(ev, (e) => el._on[k] && el._on[k](e)); }
    }
  }
  function wire(el) { if (el.nodeType === 1) { listen(el, el._on || {}); if ('value' in el && el.hasAttribute('value')) el.value = el.getAttribute('value'); el.childNodes.forEach(wire); } }
  function match(a, b) {
    const x = [...a.childNodes], y = [...b.childNodes];
    y.forEach((n, i) => {
      const o = x[i];
      if (!o) { a.appendChild(n); wire(n); return; }
      if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) { a.replaceChild(n, o); wire(n); return; }
      if (o.nodeType !== 1) { if (o.data !== n.data) o.data = n.data; return; }
      for (const t of [...n.attributes]) if (o.getAttribute(t.name) !== t.value) o.setAttribute(t.name, t.value);
      for (const t of [...o.attributes]) if (!n.hasAttribute(t.name) && t.name !== 'open') o.removeAttribute(t.name);
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(o.tagName) && n.hasAttribute('value') && o.value !== n.getAttribute('value')) o.value = n.getAttribute('value');
      listen(o, n._on || {}); match(o, n);
    });
    x.slice(y.length).forEach((o) => o.remove());
  }
  window.startPage = function (Page) {
    const view = document.getElementById('page').content, app = document.getElementById('app'), page = new Page({});
    page._draw = () => { const f = document.createElement('div'); make({ nodeType: 1, localName: 'sc-for', getAttribute: (k) => (k === 'as' ? '_' : '{{ _one }}'), childNodes: view.childNodes }, { ...page.renderVals(), _one: [0] }, f); match(app, f); };
    page._draw(); if (page.componentDidMount) page.componentDidMount();
    reveal(app);
  };
  // Sections settle in once as they come into view. Uses element.animate, so nothing is hidden if this never runs,
  // and redraws (filters, pop-ups) cannot undo it. The first screen, header and footer never move.
  function units(el, out) {
    const kids = [...el.children].filter((k) => !/^(SCRIPT|STYLE|BR)$/.test(k.tagName));
    if (el.matches('.c,.q,.ca,table,figure,li,h1,h2,h3,p,a,img,svg,form,button') || !kids.length) { out.push(el); return; }
    const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    const look = getComputedStyle(el), box = look.borderTopWidth !== '0px' || (look.backgroundColor !== 'rgba(0, 0, 0, 0)' && el.tagName !== 'SECTION');
    const parts = el.matches('section,.w') || el.querySelector('.c,.q,table,figure,img');
    if (text || box || !parts) { out.push(el); return; } // a heading with its text moves as one block
    kids.forEach((k) => units(k, out));
  }
  function reveal(app) {
    if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, all = new Map(), list = [];
    app.querySelectorAll('section').forEach((s) => { if (!s.parentElement.closest('section')) units(s, list); });
    const io = new IntersectionObserver((seen) => {
      let n = 0;
      seen.forEach((e) => {
        if (!e.isIntersecting) return;
        const a = all.get(e.target); io.unobserve(e.target); all.delete(e.target);
        a.effect.updateTiming({ delay: Math.min(n++, 5) * 60 }); a.play();
      });
    }, { rootMargin: '100000px 0px -8% 0px' });
    list.filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92).forEach((el) => {
      const a = el.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
        { duration: 600, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' });
      a.pause(); all.set(el, a); io.observe(el);
    });
    addEventListener('beforeprint', () => { io.disconnect(); all.forEach((a) => a.finish()); all.clear(); });
  }
})();
