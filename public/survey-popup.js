// EPL "Find the right help" survey (GHL survey SV1).
// - Contact page: the survey sits inline (#find-help); this script loads GHL's embed script so it sizes itself.
// - Every other page: the "Find the right help" buttons ([data-survey-open]) open it as a popup.
//   A button's data-survey-open value (for example "Insurance") opens the survey with that service picked.
// - Desktop exit intent: opens once per visitor, never on a page that already shows the survey inline.
// Loaded once from the root layout. Pages change without a reload, so everything works by event
// delegation and the popup is built on first open (after React has hydrated the page).
(() => {
  const ID = '1Lb91YZuUtB1QHbOw8UP';
  const BASE = 'https://schedule.eplfs.com/widget/survey/' + ID;
  const EMBED = 'https://schedule.eplfs.com/js/form_embed.js';
  const KEY = 'epl_find_help_seen';
  const seen = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const markSeen = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} };
  const inline = () => document.getElementById('find-help');

  const loadEmbed = () => {
    if (document.querySelector('script[src="' + EMBED + '"]')) return;
    const s = document.createElement('script');
    s.src = EMBED;
    document.body.append(s);
  };

  let dlg = null;
  let frame = null;
  let current = null;
  let lastFocus = null;

  const build = () => {
    dlg = document.createElement('div');
    dlg.className = 'survey-modal';
    dlg.hidden = true;
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-modal', 'true');
    dlg.setAttribute('aria-label', 'Find the right help at EPL');
    dlg.innerHTML = '<div class="survey-backdrop" data-survey-close></div>' +
      '<div class="survey-panel"><button type="button" class="survey-close" data-survey-close aria-label="Close">&times;</button>' +
      '<div class="survey-body"><p class="survey-loading">Loading…</p></div></div>';
    document.body.append(dlg);
  };

  const open = (service) => {
    if (!dlg) build();
    const src = BASE + (service ? '?primary_service=' + encodeURIComponent(service) : '');
    if (src !== current) {
      current = src;
      if (frame) frame.remove();
      frame = document.createElement('iframe');
      frame.src = src;
      frame.id = ID + '-popup';
      frame.title = 'Find the right help at EPL';
      frame.setAttribute('scrolling', 'no');
      frame.className = 'survey-frame';
      const loading = dlg.querySelector('.survey-loading');
      if (loading) loading.hidden = false;
      frame.addEventListener('load', () => { const l = dlg.querySelector('.survey-loading'); if (l) l.hidden = true; });
      dlg.querySelector('.survey-body').append(frame);
      loadEmbed();
    }
    lastFocus = document.activeElement;
    dlg.hidden = false;
    document.documentElement.classList.add('survey-open');
    markSeen();
    dlg.querySelector('.survey-close').focus();
  };

  const close = () => {
    if (!dlg) return;
    dlg.hidden = true;
    document.documentElement.classList.remove('survey-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-survey-open]');
    if (btn) {
      e.preventDefault();
      const here = inline();
      if (here) here.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else open(btn.getAttribute('data-survey-open') || '');
      return;
    }
    if (e.target.closest('[data-survey-close]')) close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dlg && !dlg.hidden) close(); });

  // Called by the root layout after every page change.
  window.initSurvey = () => {
    if (dlg && !dlg.hidden) close();
    if (document.querySelector('.ghl-survey')) loadEmbed();
  };
  window.initSurvey();

  if (window.matchMedia('(pointer: fine) and (min-width: 900px)').matches && !seen()) {
    const onLeave = (e) => {
      if (e.clientY <= 0 && !e.relatedTarget && !inline() && (!dlg || dlg.hidden)) {
        document.removeEventListener('mouseout', onLeave);
        const b = document.querySelector('[data-survey-open]');
        open(b ? b.getAttribute('data-survey-open') || '' : '');
      }
    };
    setTimeout(() => document.addEventListener('mouseout', onLeave), 8000);
  }
})();
