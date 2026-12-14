/* =====================================================================
   PAGE CODE · "My Fleet" page (the customer portal)
   Paste into the page code of the My Fleet page. The HTML embed's ID must be #html1.
   Customers sign in with Wix Members. The backend checks, on every call, that the
   signed-in email has been given access to an account in the Fleet CRM.
   ===================================================================== */
import wixLocationFrontend from 'wix-location-frontend';
import { authentication } from 'wix-members-frontend';
import { getPortal, getPortalReport, portalAsk, savePortalProfile, portalLogMileage } from 'backend/portal.web';

const API = { getPortal, getPortalReport, portalAsk, savePortalProfile, portalLogMileage };

$w.onReady(function () {
  const html = $w('#html1');
  // Opens another page on this site (only paths on this site, e.g. '/' for the home page).
  const goTo = path => { const p = String(path || '/'); if (p.startsWith('/') && !p.startsWith('//')) wixLocationFrontend.to(p); };
  const sendConfig = () => html.postMessage({ type: 'pf-config', loggedIn: authentication.loggedIn() });

  html.onMessage(async (event) => {
    const m = event.data || {};
    if (m.type === 'pf-hello') { sendConfig(); return; }
    if (m.type === 'pf-nav') { goTo(m.path); return; }
    if (m.type === 'pf-login') {
      authentication.promptLogin({ mode: 'login', modal: true })
        .then(() => html.postMessage({ type: 'pf-auth', loggedIn: true }))
        .catch(() => { /* closed the sign-in window */ });
      return;
    }
    if (m.type === 'pf-logout') {
      html.postMessage({ type: 'pf-auth', loggedIn: false });
      authentication.logout();
      return;
    }
    if (m.type !== 'pf-call') return;
    const fn = Object.prototype.hasOwnProperty.call(API, m.fn) ? API[m.fn] : null;
    if (!fn) { html.postMessage({ type: 'pf-result', id: m.id, ok: false, error: 'Unknown action.' }); return; }
    try {
      const result = await fn(...(Array.isArray(m.args) ? m.args : []));
      html.postMessage({ type: 'pf-result', id: m.id, ok: true, result });
    } catch (err) {
      html.postMessage({ type: 'pf-result', id: m.id, ok: false, error: String((err && err.message) || err || 'Error') });
    }
  });

  authentication.onLogin(() => html.postMessage({ type: 'pf-auth', loggedIn: true }));
  sendConfig();
});
