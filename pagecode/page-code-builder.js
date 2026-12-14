/* =====================================================================
   PAGE CODE · "Report Builder" page (admin only)
   Paste into the page code of the Report Builder page. The HTML embed's ID must be #html1.
   Every call is checked again on the server: only the site owner and
   collaborators (Permissions.Admin) can list, read, save or share reports.
   ===================================================================== */
import wixLocationFrontend from 'wix-location-frontend';
import { authentication, currentMember } from 'wix-members-frontend';
import { listReports, getReport, saveReport, setStatus, regenerateShare, duplicateReport, deleteReport, decodeVins, uploadVehiclePhoto, findPhotos, matchLibrary, saveToLibrary, listQuestions, setQuestionStatus, getCrm, getAccount, saveAccount, updateAccountField, deleteAccount, addActivity, deleteActivity, getReportHistory, listPortalUsers, addPortalUser, setPortalUserStatus, removePortalUser, replyToQuestion, logMileage, deleteMileage, getMileageFor, listWarrantyTerms, saveWarrantyTerm, deleteWarrantyTerm, importWarrantyTerms, resetWarrantyTerms, addAccountVehicle, updateAccountVehicle, removeAccountVehicle } from 'backend/fleetReports.web';

// The share-link page. Change this if you give the Report page a different URL slug.
const REPORT_PATH = '/report';
// The customer portal page (members sign in here). Change this if you give the My Fleet page a different URL slug.
const PORTAL_PATH = '/my-fleet';

const API = { listReports, getReport, saveReport, setStatus, regenerateShare, duplicateReport, deleteReport, decodeVins, uploadVehiclePhoto, findPhotos, matchLibrary, saveToLibrary, listQuestions, setQuestionStatus, getCrm, getAccount, saveAccount, updateAccountField, deleteAccount, addActivity, deleteActivity, getReportHistory, listPortalUsers, addPortalUser, setPortalUserStatus, removePortalUser, replyToQuestion, logMileage, deleteMileage, getMileageFor, listWarrantyTerms, saveWarrantyTerm, deleteWarrantyTerm, importWarrantyTerms, resetWarrantyTerms, addAccountVehicle, updateAccountVehicle, removeAccountVehicle };

$w.onReady(function () {
  const html = $w('#html1');
  // Opens another page on this site (only paths on this site, e.g. '/' for the home page).
  const goTo = path => { const p = String(path || '/'); if (p.startsWith('/') && !p.startsWith('//')) wixLocationFrontend.to(p); };

  // Who is signed in on this site (the site has its own sign-in, separate from the Wix dashboard).
  const who = async () => {
    let signedIn = false, email = '';
    try { signedIn = authentication.loggedIn(); } catch (e) { signedIn = false; }
    if (signedIn) { try { const m = await currentMember.getMember(); email = (m && m.loginEmail) || ''; } catch (e) { /* unknown */ } }
    return { signedIn, email };
  };
  const sendConfig = async () => {
    const w = await who();
    html.postMessage({ type: 'rb-config', baseUrl: wixLocationFrontend.baseUrl, reportPath: REPORT_PATH, portalPath: PORTAL_PATH, signedIn: w.signedIn, email: w.email });
  };

  html.onMessage(async (event) => {
    const m = event.data || {};
    if (m.type === 'rb-hello') { sendConfig(); return; }
    if (m.type === 'rb-nav') { goTo(m.path); return; }
    if (m.type === 'rb-login') {
      authentication.promptLogin({ mode: 'login', modal: true })
        .then(() => wixLocationFrontend.to(wixLocationFrontend.url))
        .catch(() => { /* closed the sign-in window */ });
      return;
    }
    if (m.type === 'rb-logout') {
      authentication.logout();
      setTimeout(() => wixLocationFrontend.to(wixLocationFrontend.url), 300);
      return;
    }
    if (m.type !== 'rb-call') return;
    const fn = Object.prototype.hasOwnProperty.call(API, m.fn) ? API[m.fn] : null;
    if (!fn) { html.postMessage({ type: 'rb-result', id: m.id, ok: false, error: 'Unknown action.' }); return; }
    try {
      const result = await fn(...(Array.isArray(m.args) ? m.args : []));
      html.postMessage({ type: 'rb-result', id: m.id, ok: true, result });
    } catch (err) {
      const text = String((err && err.message) || err || 'Error');
      const denied = /permission|forbidden|unauthori|not allowed|403/i.test(text);
      html.postMessage({ type: 'rb-result', id: m.id, ok: false, denied, error: denied ? 'Sign in as the site owner or a co-owner to use the Report Builder.' : text });
    }
  });

  sendConfig();
});