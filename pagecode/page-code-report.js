/* =====================================================================
   PAGE CODE · "Report" page (the customer's share link)
   Paste into the page code of the Report page. The HTML embed's ID must be #html1.
   Link format: https://YOUR-SITE.com/report?r=<share token>
   ===================================================================== */
import wixLocationFrontend from 'wix-location-frontend';
import { getSharedReport, submitQuestion } from 'backend/fleetReports.web';

$w.onReady(function () {
  const html = $w('#html1');
  // Opens another page on this site (only paths on this site, e.g. '/' for the home page).
  const goTo = path => { const p = String(path || '/'); if (p.startsWith('/') && !p.startsWith('//')) wixLocationFrontend.to(p); };
  const token = String(wixLocationFrontend.query.r || '');
  const sendConfig = () => html.postMessage({ type: 'rv-config', token });

  html.onMessage(async (event) => {
    const m = event.data || {};
    if (m.type === 'rv-hello') { sendConfig(); return; }
    if (m.type === 'rv-nav') { goTo(m.path); return; }
    if (m.type === 'rv-pin') {
      try {
        const res = await getSharedReport(token, String(m.pin || ''));
        html.postMessage(Object.assign({ type: 'rv-result', id: m.id }, res));
      } catch (err) {
        html.postMessage({ type: 'rv-result', id: m.id, ok: false, error: 'unavailable' });
      }
      return;
    }
    if (m.type === 'rv-ask') {
      try {
        const res = await submitQuestion(token, String(m.pin || ''), m.question || {});
        html.postMessage(Object.assign({ type: 'rv-ask-result', id: m.id }, res));
      } catch (err) {
        html.postMessage({ type: 'rv-ask-result', id: m.id, ok: false, error: 'unavailable' });
      }
    }
  });

  sendConfig();
});
