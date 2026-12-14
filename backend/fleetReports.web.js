/* =====================================================================
   backend/fleetReports.web.js  ·  Texas Pro Fleet · Fleet Reports
   ---------------------------------------------------------------------
   Admin methods: only signed-in site owners / collaborators (Permissions.Admin).
   Public method: getSharedReport(token, pin), for the customer Report page.
   Needs backend/fleetCore.js (shared helpers). The customer portal lives in backend/portal.web.js.
   CMS collections (permissions: Admin only for view/add/update/delete):
     FleetReports · VehicleLibrary · ReportQuestions · Accounts · AccountActivity · PortalUsers
   Packages (Code panel → Packages & Apps → npm): @wix/media, @wix/essentials
   Free data only: NHTSA (VIN decoding, vehicle photos) and Wikimedia Commons (photos). No API keys.
   ===================================================================== */
import { Permissions, webMethod } from 'wix-web-module';
import wixData from 'wix-data';
import crypto from 'crypto';
import { fetch as wixFetch } from 'wix-fetch';
import { files } from '@wix/media';
import { auth } from '@wix/essentials';
import { WARRANTY, DEFAULT_WARRANTY, warrantyRow, COLLECTION, ACCOUNTS, ACTIVITY, QUESTIONS, PORTAL, MILEAGE, SCHEDULES, OPTS, num, iso, clean, errMsg, recOf, dayOf, metricsOf, historyFor, allItems, logActivity, insertQuestion, txt, latestMileage, insertMileage, odometerHistory } from 'backend/fleetCore';

const LIBRARY = 'VehicleLibrary';
const MEDIA_FOLDER = '/Fleet Reports/Vehicles';
const MAX_TRIES = 5;          // wrong PINs before a lockout
const LOCK_MINUTES = 15;      // lockout length

/* ---------- helpers ---------- */
const newToken = () => crypto.randomBytes(16).toString('hex');
const newPin = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');
/* 'YYYY-MM-DD' is saved at noon UTC so it shows as the same calendar day everywhere in the US. */
const toDate = (/** @type {any} */ v) => { const s = String(v || ''); const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? s + 'T12:00:00Z' : s); return isNaN(d.getTime()) ? new Date() : d; };

function totals(/** @type {any} */ data){
  const rows = (data && Array.isArray(data.vehicles) ? data.vehicles : []).filter((/** @type {any} */ v) => !String(v.rec || '').toLowerCase().startsWith('add'));
  let value = 0, owe = 0;
  rows.forEach((/** @type {any} */ v) => { value += num(v.value); if (v.finance !== 'Owned') owe += num(v.payoff); });
  return { vehicleCount: rows.length, totalValue: Math.round(value), netEquity: Math.round(value - owe) };
}

/* Plain JSON for the page (dates as ISO strings). */
function summary(/** @type {any} */ it){
  return {
    _id: it._id, title: it.title || '', company: it.company || '', contactName: it.contactName || '', contactEmail: it.contactEmail || '',
    preparedDate: iso(it.preparedDate), status: it.status || 'draft', shareEnabled: it.shareEnabled !== false,
    vehicleCount: it.vehicleCount || 0, totalValue: it.totalValue || 0, netEquity: it.netEquity || 0,
    shareToken: it.shareToken || '', pin: it.pin || '', updated: iso(it._updatedDate), created: iso(it._createdDate),
    accountId: it.accountId || '', viewCount: it.viewCount || 0, lastViewedAt: iso(it.lastViewedAt)
  };
}
const full = (/** @type {any} */ it) => Object.assign(summary(it), { data: it.data || {} });

async function getItem(/** @type {any} */ id){
  const it = await wixData.get(COLLECTION, String(id), OPTS);
  if (!it) throw new Error('Report not found.');
  return it;
}

/* ---------- admin: list / read ---------- */
export const listReports = webMethod(Permissions.Admin, async () => {
  const out = [];
  let res = await wixData.query(COLLECTION).descending('_updatedDate').limit(1000).find(OPTS);
  out.push(...res.items);
  while (res.hasNext()) { res = await res.next(); out.push(...res.items); }
  const nq = await newQuestionCounts();
  return out.map(it => Object.assign(summary(it), { newQuestions: nq[it._id] || 0 }));
});

export const getReport = webMethod(Permissions.Admin, async (id) => full(await getItem(id)));

/* ---------- admin: create / update ---------- */
export const saveReport = webMethod(Permissions.Admin, async (/** @type {any} */ payload) => {
  payload = payload || {};
  const data = payload.data && typeof payload.data === 'object' ? payload.data : {};
  const fields = Object.assign({
    title: clean(payload.title) || 'Fleet Evaluation & Strategy Report',
    company: clean(payload.company || data.company),
    contactName: clean(payload.contactName),
    contactEmail: clean(payload.contactEmail),
    preparedDate: toDate(payload.preparedDate),
    data
  }, totals(data));
  if (!fields.company) throw new Error('Company name is required.');
  if (JSON.stringify(data).length > 450000) throw new Error('This report is too large to save. Split it into two reports.');

  if (payload._id) {
    const current = await getItem(payload._id);          // update() replaces the whole item, so merge first
    const next = Object.assign({}, current, fields);
    if (payload.accountId) next.accountId = String(payload.accountId);
    else if (!current.accountId) next.accountId = await accountFor(next);
    const saved = await wixData.update(COLLECTION, next, OPTS);
    return full(saved);
  }
  const accountId = payload.accountId ? String(payload.accountId) : await accountFor(fields);
  const saved = await wixData.insert(COLLECTION, Object.assign(fields, {
    accountId, status: 'draft', shareEnabled: true, shareToken: newToken(), pin: newPin(), failedPins: 0, lockedUntil: null, viewCount: 0
  }), OPTS);
  await logActivity(accountId, 'report', 'Report created: ' + (saved.title || 'Fleet report'), { reportId: saved._id });
  return full(saved);
});

/* status: 'draft' | 'published'. Only published reports open from the share link. */
export const setStatus = webMethod(Permissions.Admin, async (id, status, shareEnabled) => {
  const it = await getItem(id);
  const was = it.status;
  it.status = status === 'published' ? 'published' : 'draft';
  if (typeof shareEnabled === 'boolean') it.shareEnabled = shareEnabled;
  const saved = await wixData.update(COLLECTION, it, OPTS);
  if (was !== saved.status) await logActivity(it.accountId, 'report', (saved.status === 'published' ? 'Report published' : 'Report unpublished') + (it.preparedDate ? ' (' + iso(it.preparedDate).slice(0, 10) + ')' : ''), { reportId: it._id });
  return summary(saved);
});

/* New link and/or PIN. The old link (or PIN) stops working immediately. */
export const regenerateShare = webMethod(Permissions.Admin, async (/** @type {string} */ id, /** @type {any} */ what) => {
  const it = await getItem(id);
  what = what || { token: true, pin: true };
  if (what.token) it.shareToken = newToken();
  if (what.pin) it.pin = newPin();
  it.failedPins = 0; it.lockedUntil = null;
  return summary(await wixData.update(COLLECTION, it, OPTS));
});

export const duplicateReport = webMethod(Permissions.Admin, async (id) => {
  const it = await getItem(id);
  const copy = {
    title: it.title, company: (it.company || '') + ' (copy)', contactName: it.contactName, contactEmail: it.contactEmail,
    preparedDate: new Date(), data: Object.assign({}, it.data || {}, { company: ((it.data && it.data.company) || it.company || '') + ' (copy)' }),
    vehicleCount: it.vehicleCount, totalValue: it.totalValue, netEquity: it.netEquity, accountId: it.accountId || '',
    status: 'draft', shareEnabled: true, shareToken: newToken(), pin: newPin(), failedPins: 0, lockedUntil: null
  };
  return summary(await wixData.insert(COLLECTION, copy, OPTS));
});

export const deleteReport = webMethod(Permissions.Admin, async (id) => {
  const it = await wixData.get(COLLECTION, String(id), OPTS);
  await wixData.remove(COLLECTION, String(id), OPTS);
  if (it) await logActivity(it.accountId, 'report', 'Report deleted' + (it.preparedDate ? ' (' + iso(it.preparedDate).slice(0, 10) + ')' : ''), {});
  return { ok: true };
});


/* ---------- KPIs per report, for charts over time ----------
   Same math as the report itself (renderer.js compute), so the history lines up with what customers see. */
/* Earlier published reports for the same account (before this report's date), oldest first,
   plus the previous report's vehicle list so the report can say what changed. */

/* Admin: the same history, for the builder's preview. */
export const getReportHistory = webMethod(Permissions.Admin, async (/** @type {any} */ p) => {
  p = p || {};
  try { return await historyFor(p.accountId, p.preparedDate, p.id); } catch (e) { return { prior: [], prevVehicles: [] }; }
});

/* =====================================================================
   ACCOUNTS (CRM): one per customer company, with an activity timeline
   ===================================================================== */
const STAGES = ['prospect', 'proposal', 'active', 'renewal', 'inactive'];
/** @type {Record<string, string>} */
const STAGE_NAME = { prospect: 'Prospect', proposal: 'Proposal', active: 'Active', renewal: 'Renewal', inactive: 'Inactive' };
const MANUAL = ['note', 'call', 'meeting', 'email', 'text'];
const VIEW_GAP_HOURS = 6;     // a report re-opened within this many hours counts as the same visit
const normCo = (/** @type {any} */ s) => String(s || '').toLowerCase().replace(/\(copy\)/g, ' ').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ')
  .replace(/\b(inc|llc|l l c|co|corp|corporation|company|ltd|the)\b/g, ' ').replace(/\s+/g, ' ').trim();
const dateOrNull = (/** @type {any} */ v) => { if (!v) return null; const d = toDate(v); return isNaN(d.getTime()) ? null : d; };

function accountOut(/** @type {any} */ a){
  return {
    _id: a._id, company: a.company || '', stage: STAGES.includes(a.stage) ? a.stage : 'prospect',
    contactName: a.contactName || '', contactTitle: a.contactTitle || '', contactEmail: a.contactEmail || '', contactPhone: a.contactPhone || '',
    address: a.address || '', background: a.background || '',
    nextFollowUp: iso(a.nextFollowUp), followUpNote: a.followUpNote || '', lastContact: iso(a.lastContact),
    mileageSchedule: SCHEDULES.includes(a.mileageSchedule) ? a.mileageSchedule : 'quarterly',
    created: iso(a._createdDate), updated: iso(a._updatedDate)
  };
}
const activityOut = (/** @type {any} */ x) => ({ _id: x._id, accountId: x.accountId, type: x.type, text: x.text || '', date: iso(x.date || x._createdDate), reportId: x.reportId || '', company: x.company || '', created: iso(x._createdDate) });

async function noteView(/** @type {any} */ it){
  try {
    const last = it.lastViewedAt ? new Date(it.lastViewedAt).getTime() : 0;
    if (Date.now() - last < VIEW_GAP_HOURS * 3600000) return;
    const fresh = await wixData.get(COLLECTION, it._id, OPTS);
    if (!fresh) return;
    fresh.lastViewedAt = new Date(); fresh.viewCount = (fresh.viewCount || 0) + 1;
    await wixData.update(COLLECTION, fresh, OPTS);
    await logActivity(it.accountId, 'viewed', 'Customer opened the report' + (it.preparedDate ? ' (' + iso(it.preparedDate).slice(0, 10) + ')' : ''), { reportId: it._id });
  } catch (e) { /* never block the customer */ }
}
/* Finds the account for a report by company name, or creates one. Returns '' if the CRM isn't set up. */
async function accountFor(/** @type {any} */ r){
  try {
    const key = normCo(r.company);
    if (!key) return '';
    const all = await allItems(ACCOUNTS);
    const hit = all.find(a => normCo(a.company) === key);
    if (hit) return hit._id;
    const made = await wixData.insert(ACCOUNTS, { company: String(r.company || '').replace(/\s*\(copy\)\s*$/i, '').trim(), stage: r.status === 'published' ? 'active' : 'prospect', contactName: r.contactName || '', contactEmail: r.contactEmail || '', lastContact: null, nextFollowUp: null }, OPTS);
    return made._id;
  } catch (e) { return ''; }
}

/* Everything the dashboard needs in one call: accounts, report summaries and the latest report's data for each account. */
export const getCrm = webMethod(Permissions.Admin, async () => {
  const items = await allItems(COLLECTION, q => q.descending('_updatedDate'));
  const nq = await newQuestionCounts();
  /** @type {any[]} */ let accounts = [];
  let setup = '';
  try { accounts = await allItems(ACCOUNTS); }
  catch (e) { setup = 'The Accounts collection isn’t set up yet (' + errMsg(e) + ').'; }

  if (!setup) {
    // First run (and any report saved before accounts existed): group reports into accounts by company name.
    const byKey = new Map(accounts.map(a => [normCo(a.company), a]));
    for (const it of items.filter(x => !x.accountId || !accounts.some(a => a._id === x.accountId))) {
      const key = normCo(it.company); if (!key) continue;
      let a = byKey.get(key);
      if (!a) {
        a = await wixData.insert(ACCOUNTS, { company: String(it.company || '').replace(/\s*\(copy\)\s*$/i, '').trim(), stage: it.status === 'published' ? 'active' : 'prospect', contactName: it.contactName || '', contactEmail: it.contactEmail || '', lastContact: null, nextFollowUp: null }, OPTS);
        accounts.push(a); byKey.set(key, a);
      }
      it.accountId = a._id;
      await wixData.update(COLLECTION, it, OPTS);
    }
  }
  // The newest report per account (published first, then drafts) is what the dashboard counts.
  /** @type {Record<string, any>} */ const latest = {};
  const t = (/** @type {any} */ x) => new Date(x.preparedDate || x._createdDate).getTime() || 0;
  items.forEach(it => {
    const k = it.accountId; if (!k) return;
    const cur = latest[k], pub = it.status === 'published';
    if (!cur || (pub && cur.status !== 'published') || (pub === (cur.status === 'published') && t(it) > t(cur))) latest[k] = it;
  });
  /** @type {Record<string, any>} */ const latestOut = {};
  Object.keys(latest).forEach(k => { const it = latest[k]; latestOut[k] = { reportId: it._id, status: it.status || 'draft', preparedDate: iso(it.preparedDate), data: { preparedDate: iso(it.preparedDate), company: it.company, vehicles: (it.data && it.data.vehicles) || [] } }; });
  /** @type {any[]} */ let recent = [];
  if (!setup) { try { recent = (await wixData.query(ACTIVITY).descending('_createdDate').limit(30).find(OPTS)).items.map(activityOut); } catch (e) { setup = 'The AccountActivity collection isn’t set up yet (' + errMsg(e) + ').'; } }
  /** @type {Record<string, any>} */ const mileage = {};
  try {
    (await allItems(MILEAGE, q => q.descending('readingDate'))).forEach(x => {
      const m = mileage[x.accountId] = mileage[x.accountId] || {};
      if (!m[x.vehicleKey]) m[x.vehicleKey] = { odometer: x.odometer, date: iso(x.readingDate), source: x.source || '', by: x.enteredBy || '' };
    });
  } catch (e) { /* MileageLog not set up yet */ }
  return {
    setup, mileage,
    accounts: accounts.map(accountOut),
    reports: items.map(it => Object.assign(summary(it), { newQuestions: nq[it._id] || 0 })),
    snapshots: items.filter(it => it.accountId).map(it => ({ id: it._id, accountId: it.accountId, date: iso(it.preparedDate), status: it.status || 'draft', updated: iso(it._updatedDate), m: metricsOf(it.data || {}, it.preparedDate) })),
    latest: latestOut,
    recent
  };
});

export const getAccount = webMethod(Permissions.Admin, async (/** @type {any} */ id) => {
  const a = await wixData.get(ACCOUNTS, String(id), OPTS);
  if (!a) throw new Error('Account not found.');
  const reps = await allItems(COLLECTION, q => q.eq('accountId', a._id));
  const nq = await newQuestionCounts();
  const acts = (await wixData.query(ACTIVITY).eq('accountId', a._id).descending('date').limit(500).find(OPTS)).items.map(activityOut);
  /** @type {any[]} */ let questions = [];
  try {
    const ids = reps.map(r => r._id);
    if (ids.length) questions = (await wixData.query(QUESTIONS).hasSome('reportId', ids).descending('_createdDate').limit(200).find(OPTS)).items
      .map((/** @type {any} */ x) => Object.assign({}, x, { _createdDate: iso(x._createdDate), _updatedDate: iso(x._updatedDate), answeredAt: iso(x.answeredAt) }));
  } catch (e) { /* questions not set up */ }
  /** @type {any[]} */ let portalUsers = []; let portalSetup = '';
  try { portalUsers = (await wixData.query(PORTAL).eq('accountId', a._id).limit(100).find(OPTS)).items.map(portalUserOut); }
  catch (e) { portalSetup = 'The PortalUsers collection isn’t set up yet (' + errMsg(e) + ').'; }
  /** @type {any[]} */ let mileageLog = []; let mileageSetup = '';
  try { mileageLog = (await wixData.query(MILEAGE).eq('accountId', a._id).descending('readingDate').limit(200).find(OPTS)).items.map((/** @type {any} */ x) => ({ _id: x._id, key: x.vehicleKey, vin: x.vin || '', name: x.vehicleName || '', odometer: x.odometer, date: iso(x.readingDate), source: x.source || '', by: x.enteredBy || '', created: iso(x._createdDate) })); }
  catch (e) { mileageSetup = 'The MileageLog collection isn’t set up yet (' + errMsg(e) + ').'; }
  /** @type {Record<string, any>} */ const mileageLatest = {};
  mileageLog.forEach(x => { if (!mileageLatest[x.key]) mileageLatest[x.key] = { odometer: x.odometer, date: x.date, source: x.source, by: x.by }; });
  return {
    account: accountOut(a), portalUsers, portalSetup, mileageLog, mileageLatest, mileageSetup, odoHistory: await odometerHistory(a._id, reps),
    reports: reps.map(it => Object.assign(summary(it), { newQuestions: nq[it._id] || 0 })).sort((x, y) => (new Date(y.preparedDate || 0).getTime()) - (new Date(x.preparedDate || 0).getTime())),
    activity: acts,
    questions
  };
});

export const saveAccount = webMethod(Permissions.Admin, async (/** @type {any} */ p) => {
  p = p || {};
  const fields = {
    company: clean(p.company), contactName: clean(p.contactName), contactTitle: clean(p.contactTitle),
    contactEmail: clean(p.contactEmail).toLowerCase(), contactPhone: clean(p.contactPhone), address: clean(p.address),
    background: String(p.background == null ? '' : p.background).slice(0, 5000),
    stage: STAGES.includes(p.stage) ? p.stage : 'prospect'
  };
  if (!fields.company) throw new Error('Company name is required.');
  if (p._id) {
    const cur = await wixData.get(ACCOUNTS, String(p._id), OPTS);
    if (!cur) throw new Error('Account not found.');
    const next = Object.assign({}, cur, fields);
    if ('nextFollowUp' in p) { next.nextFollowUp = dateOrNull(p.nextFollowUp); next.followUpNote = clean(p.followUpNote); }
    const saved = await wixData.update(ACCOUNTS, next, OPTS);
    if ((cur.stage || 'prospect') !== saved.stage) await logActivity(saved._id, 'stage', `Stage: ${STAGE_NAME[cur.stage || 'prospect']} → ${STAGE_NAME[saved.stage]}`, {});
    return accountOut(saved);
  }
  const dupe = (await allItems(ACCOUNTS)).find(a => normCo(a.company) === normCo(fields.company));
  if (dupe) throw new Error(`There’s already an account for ${dupe.company}.`);
  const saved = await wixData.insert(ACCOUNTS, Object.assign(fields, { nextFollowUp: dateOrNull(p.nextFollowUp), followUpNote: clean(p.followUpNote), lastContact: null }), OPTS);
  await logActivity(saved._id, 'stage', 'Account created as ' + STAGE_NAME[saved.stage], {});
  return accountOut(saved);
});

/* Quick changes from the account header: stage, or the next follow-up. */
export const updateAccountField = webMethod(Permissions.Admin, async (/** @type {any} */ id, /** @type {any} */ changes) => {
  const cur = await wixData.get(ACCOUNTS, String(id), OPTS);
  if (!cur) throw new Error('Account not found.');
  changes = changes || {};
  const next = Object.assign({}, cur);
  if (changes.stage && STAGES.includes(changes.stage)) next.stage = changes.stage;
  if ('nextFollowUp' in changes) next.nextFollowUp = dateOrNull(changes.nextFollowUp);
  if ('followUpNote' in changes) next.followUpNote = clean(changes.followUpNote);
  if (changes.mileageSchedule && SCHEDULES.includes(changes.mileageSchedule)) next.mileageSchedule = changes.mileageSchedule;
  const saved = await wixData.update(ACCOUNTS, next, OPTS);
  if ((cur.stage || 'prospect') !== saved.stage) await logActivity(saved._id, 'stage', `Stage: ${STAGE_NAME[cur.stage || 'prospect']} → ${STAGE_NAME[saved.stage]}`, {});
  return accountOut(saved);
});

/* Only accounts without reports can be deleted (mark the others Inactive). */
export const deleteAccount = webMethod(Permissions.Admin, async (/** @type {any} */ id) => {
  const n = await wixData.query(COLLECTION).eq('accountId', String(id)).count(OPTS);
  if (n) throw new Error('This account has reports. Delete its reports first, or set the stage to Inactive.');
  const acts = await allItems(ACTIVITY, q => q.eq('accountId', String(id)));
  for (const x of acts) await wixData.remove(ACTIVITY, x._id, OPTS);
  await wixData.remove(ACCOUNTS, String(id), OPTS);
  return { ok: true };
});

/* A note, call, meeting, email or text. Calls, meetings, emails and texts update "last contact".
   followUp: { date, note } sets the next follow-up; { date: null } clears it. */
export const addActivity = webMethod(Permissions.Admin, async (/** @type {any} */ accountId, /** @type {any} */ p) => {
  p = p || {};
  const a = await wixData.get(ACCOUNTS, String(accountId), OPTS);
  if (!a) throw new Error('Account not found.');
  const type = MANUAL.includes(p.type) ? p.type : 'note';
  const text = String(p.text || '').trim().slice(0, 3000);
  const date = p.date ? toDate(p.date) : new Date();
  if (!text && !p.followUp) throw new Error('Write a note first.');
  let act = null;
  if (text) act = await wixData.insert(ACTIVITY, { accountId: a._id, company: a.company || '', type, text, date }, OPTS);
  const next = Object.assign({}, a);
  if (type !== 'note' && text && (!a.lastContact || new Date(a.lastContact).getTime() < date.getTime())) next.lastContact = date;
  if (p.followUp) {
    const nd = dateOrNull(p.followUp.date);
    if (!nd && a.nextFollowUp) await wixData.insert(ACTIVITY, { accountId: a._id, company: a.company || '', type: 'followup', text: 'Follow-up done' + (a.followUpNote ? ': ' + a.followUpNote : ''), date: new Date() }, OPTS);
    next.nextFollowUp = nd; next.followUpNote = nd ? clean(p.followUp.note) : '';
  }
  const saved = await wixData.update(ACCOUNTS, next, OPTS);
  return { activity: act ? activityOut(act) : null, account: accountOut(saved) };
});

export const deleteActivity = webMethod(Permissions.Admin, async (/** @type {any} */ id) => {
  const x = await wixData.get(ACTIVITY, String(id), OPTS);
  if (!x) return { ok: true };
  if (!MANUAL.includes(x.type)) throw new Error('Automatic entries can’t be deleted.');
  await wixData.remove(ACTIVITY, x._id, OPTS);
  return { ok: true };
});

/* ---------- public: the customer's share link ---------- */
/* Checks the link and PIN (counting wrong PINs toward the lockout). Returns { it } or { error }. */
async function checkAccess(/** @type {any} */ token, /** @type {any} */ pin){
  token = String(token || ''); pin = String(pin || '');
  if (!/^[a-f0-9]{32}$/.test(token)) return { error: { ok: false, error: 'not_found' } };
  if (!/^\d{6}$/.test(pin)) return { error: { ok: false, error: 'bad_pin' } };

  const res = await wixData.query(COLLECTION).eq('shareToken', token).limit(1).find(OPTS);
  const it = res.items[0];
  if (!it || it.status !== 'published' || it.shareEnabled === false) return { error: { ok: false, error: 'not_found' } };

  const now = Date.now();
  if (it.lockedUntil && new Date(it.lockedUntil).getTime() > now) {
    return { error: { ok: false, error: 'locked', retryMinutes: Math.ceil((new Date(it.lockedUntil).getTime() - now) / 60000) } };
  }
  const a = Buffer.from(pin), b = Buffer.from(String(it.pin || ''));
  const match = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!match) {
    const fails = (it.failedPins || 0) + 1;
    if (fails >= MAX_TRIES) { it.failedPins = 0; it.lockedUntil = new Date(now + LOCK_MINUTES * 60000); }
    else { it.failedPins = fails; it.lockedUntil = null; }
    await wixData.update(COLLECTION, it, OPTS);
    return { error: fails >= MAX_TRIES ? { ok: false, error: 'locked', retryMinutes: LOCK_MINUTES } : { ok: false, error: 'bad_pin', remaining: MAX_TRIES - fails } };
  }
  if (it.failedPins || it.lockedUntil) { it.failedPins = 0; it.lockedUntil = null; await wixData.update(COLLECTION, it, OPTS); }
  return { it };
}

export const getSharedReport = webMethod(Permissions.Anyone, async (token, pin) => {
  const acc = await checkAccess(token, pin);
  if (acc.error) return acc.error;
  const it = acc.it;
  await noteView(it);
  // Never send the PIN, token, contact details or internal notes back to the browser.
  const data = Object.assign({}, it.data || {});
  data.vehicles = (data.vehicles || []).map((/** @type {any} */ v) => { const c = Object.assign({}, v); delete c.notes; return c; });
  try { data._history = await historyFor(it.accountId, it.preparedDate || data.preparedDate, it._id); } catch (e) { data._history = null; }
  return { ok: true, report: { company: it.company, title: it.title, preparedDate: iso(it.preparedDate), updated: iso(it._updatedDate), data } };
});

/* =====================================================================
   CUSTOMER QUESTIONS (sent from the report, read in the Report Builder)
   ===================================================================== */

export const submitQuestion = webMethod(Permissions.Anyone, async (token, pin, /** @type {any} */ q) => {
  const acc = await checkAccess(token, pin);
  if (acc.error) return acc.error;
  return insertQuestion(acc.it, q, '');
});


/* Admin: questions for one report (or all reports when reportId is empty), newest first. */
export const listQuestions = webMethod(Permissions.Admin, async (/** @type {any} */ reportId) => {
  try {
    let q = wixData.query(QUESTIONS).descending('_createdDate').limit(500);
    if (reportId) q = q.eq('reportId', String(reportId));
    const res = await q.find(OPTS);
    return { ok: true, items: res.items.map((/** @type {any} */ x) => Object.assign({}, x, { _createdDate: iso(x._createdDate), _updatedDate: iso(x._updatedDate), answeredAt: iso(x.answeredAt) })) };
  } catch (e) { return { ok: false, error: 'The ReportQuestions collection isn’t set up yet (' + ((e && /** @type {any} */ (e).message) || e) + ').', items: [] }; }
});

/* status: 'new' | 'answered' | 'archived' */
export const setQuestionStatus = webMethod(Permissions.Admin, async (/** @type {any} */ id, /** @type {any} */ status, /** @type {any} */ adminNote) => {
  const cur = await wixData.get(QUESTIONS, String(id), OPTS);
  if (!cur) throw new Error('That question no longer exists.');
  const st = ['new', 'answered', 'archived'].includes(status) ? status : 'new';
  const next = Object.assign({}, cur, { status: st, answeredAt: st === 'answered' ? new Date() : (st === 'new' ? null : cur.answeredAt || null) });
  if (typeof adminNote === 'string') next.adminNote = adminNote.slice(0, 2000);
  const saved = await wixData.update(QUESTIONS, next, OPTS);
  return Object.assign({}, saved, { _createdDate: iso(saved._createdDate), _updatedDate: iso(saved._updatedDate), answeredAt: iso(saved.answeredAt) });
});

/* Count of new questions per report, for the list badges. */
async function newQuestionCounts(){
  /** @type {Record<string, number>} */ const out = {};
  try {
    let res = await wixData.query(QUESTIONS).eq('status', 'new').limit(1000).find(OPTS);
    res.items.forEach((/** @type {any} */ x) => { out[x.reportId] = (out[x.reportId] || 0) + 1; });
  } catch (e) { /* collection not created yet */ }
  return out;
}

/* =====================================================================
   VEHICLE DATA & PHOTOS (admin only)
   ===================================================================== */
const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;
// Node's built-in fetch when the Wix runtime has it; otherwise Wix's own fetch (wix-fetch).
const httpFetch = (/** @type {string} */ url, /** @type {any} */ opt = undefined) => (typeof globalThis.fetch === 'function' ? globalThis.fetch(url, opt) : wixFetch(url, opt));
const titleCase = (/** @type {any} */ s) => String(s || '').toLowerCase().replace(/\b([a-z])/g, c => c.toUpperCase())
  .replace(/\b(Gmc|Bmw|Ram|Hd|Xl|Xlt|Lt|Ls|Sle|Slt|Ltz|Rst|Ss|Gt|Awd|4wd|2wd|Cng|Ev|Usa|Llc)\b/g, w => w.toUpperCase());
const slug = (/** @type {any} */ s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* Free VIN decoding from NHTSA (vPIC). Up to 50 VINs per call. */
/* Decodes VINs with NHTSA's free vPIC service. Never throws: a VIN that can't be decoded comes back as
   { ok: false, error, unreachable? } so the builder can show the real reason (Wix hides thrown errors). */
const VPIC = 'https://vpic.nhtsa.dot.gov/api/vehicles/';
const VPIC_HEADERS = { 'Accept': 'application/json', 'User-Agent': 'TexasProFleet-ReportBuilder/1.0 (+https://TexasProFleet.com)' };
function vinResult(/** @type {any} */ r){
  const codes = String(r.ErrorCode || '').split(',').map(x => x.trim());
  const ok = codes.includes('0') || (r.Make && r.Model && r.ModelYear);
  return ok ? {
    ok: true,
    year: r.ModelYear ? +r.ModelYear : '',
    make: titleCase(r.Make),
    model: String(r.Model || '').trim(),
    trim: [r.Series, r.Trim].map(x => String(x || '').trim()).filter(Boolean).filter((x, j, a) => a.indexOf(x) === j).join(' '),
    bodyClass: String(r.BodyClass || '').trim(),
    vehicleType: String(r.VehicleType || '').trim(),
    gvwr: String(r.GVWR || '').split(':')[0].trim(),
    drive: String(r.DriveType || '').split('/')[0].trim(),
    fuel: String(r.FuelTypePrimary || '').trim(),
    engine: [r.DisplacementL ? (Math.round(+r.DisplacementL * 10) / 10) + 'L' : '', r.EngineCylinders ? (r.EngineConfiguration && /v/i.test(r.EngineConfiguration) ? 'V' : 'I') + r.EngineCylinders : '', /diesel/i.test(r.FuelTypePrimary || '') ? 'diesel' : ''].filter(Boolean).join(' '),
    doors: String(r.Doors || '').trim(),
    cab: String(r.CabType || '').trim(),
    maker: titleCase(r.Manufacturer)
  } : { ok: false, error: String(r.ErrorText || 'VIN not recognized').split(';')[0] };
}
async function vpicJson(/** @type {string} */ url, /** @type {any} */ opt = undefined){
  const res = await httpFetch(url, Object.assign({ headers: VPIC_HEADERS }, opt || {}));
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return /** @type {any} */ (await res.json());
}
export const decodeVins = webMethod(Permissions.Admin, async (/** @type {any} */ vins) => {
  const list = [...new Set((Array.isArray(vins) ? vins : [vins]).map(v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '')).filter(v => VIN_RE.test(v)))];
  /** @type {Record<string, any>} */ const out = {};
  for (let i = 0; i < list.length; i += 50) {
    const chunk = list.slice(i, i + 50);
    try {
      // 1 · the batch endpoint (one request for up to 50 VINs)
      const json = await vpicJson(VPIC + 'DecodeVINValuesBatch/', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/x-www-form-urlencoded' }, VPIC_HEADERS), body: 'format=json&data=' + encodeURIComponent(chunk.join(';')) });
      (json.Results || []).forEach((/** @type {any} */ r) => { out[String(r.VIN || '').toUpperCase()] = vinResult(r); });
    } catch (e) {
      console.error('decodeVins: batch request failed, trying one VIN at a time', errMsg(e));
    }
    // 2 · anything the batch didn't answer: one request per VIN
    for (const vin of chunk.filter(v => !out[v])) {
      try {
        const json = await vpicJson(VPIC + 'DecodeVinValues/' + encodeURIComponent(vin) + '?format=json');
        const r = (json.Results || [])[0];
        out[vin] = r ? vinResult(Object.assign({ VIN: vin }, r)) : { ok: false, error: 'VIN not recognized' };
      } catch (e) {
        console.error('decodeVins: NHTSA request failed for', vin, errMsg(e));
        out[vin] = { ok: false, unreachable: true, error: 'The NHTSA VIN decoder couldn’t be reached (' + errMsg(e) + ')' };
      }
    }
  }
  return out;
});

/* Upload bytes to the site's Media Manager and return the public static URL. */
async function toMedia(/** @type {Buffer} */ buffer, /** @type {string} */ mimeType, /** @type {string} */ fileName){
  const gen = auth.elevate(files.generateFileUploadUrl);
  /** @type {any} */ const out = await gen(mimeType, { fileName, filePath: MEDIA_FOLDER });
  const uploadUrl = out && (out.uploadUrl || (out.data && out.data.uploadUrl));
  if (!uploadUrl) throw new Error('no upload link from the Media Manager');
  const res = await httpFetch(uploadUrl + (uploadUrl.includes('?') ? '&' : '?') + 'filename=' + encodeURIComponent(fileName), {
    method: 'PUT', headers: { 'Content-Type': mimeType }, body: buffer
  });
  if (!res.ok) throw new Error('Couldn’t save the image to your Media Manager.');
  /** @type {any} */ const json = await res.json();
  const f = json && json.file;
  const url = f && (f.url || (f.media && f.media.image && f.media.image.image && f.media.image.image.url));
  if (!url) throw new Error('The Media Manager didn’t return an image link.');
  return url;
}

/* A photo you upload yourself (already resized in the browser). */
export const uploadVehiclePhoto = webMethod(Permissions.Admin, async (base64, mimeType, fileName) => {
  mimeType = /^image\/(jpeg|png|webp)$/.test(mimeType) ? mimeType : 'image/jpeg';
  const buf = Buffer.from(String(base64 || '').replace(/^data:[^,]+,/, ''), 'base64');
  if (!buf.length) throw new Error('That image is empty.');
  if (buf.length > 8 * 1024 * 1024) throw new Error('That image is too large (8 MB max).');
  const name = (String(fileName || 'vehicle').replace(/\.[a-z0-9]+$/i, '').replace(/[^\w\- ]+/g, '').trim() || 'vehicle') + '-' + Date.now().toString(36) + (mimeType === 'image/png' ? '.png' : mimeType === 'image/webp' ? '.webp' : '.jpg');
  const url = await toMedia(buf, mimeType, name);
  return { ok: true, url };
});

/* =====================================================================
   FREE VEHICLE PHOTOS
   Search Wikimedia Commons (free, licensed, linking allowed) and NHTSA's
   own vehicle photos, then remember your pick per model in VehicleLibrary.
   ===================================================================== */
const UA = { 'User-Agent': 'TexasProFleet-ReportBuilder/1.0 (+https://TexasProFleet.com; vehicle photo lookup)', 'Api-User-Agent': 'TexasProFleet-ReportBuilder/1.0' };
const SKIP = /\b(interior|dashboard|cockpit|seats?|engine|motor|badge|emblem|logo|grille|wheels?|tires?|taillights?|headlights?|steering|console|fire|police|sheriff|ambulance|ems|rescue|tow|towing|wreck|wrecked|crash|accident|burned|rusty|abandoned|lifted|monster|drift|racing|livery|toy|diecast|lego|drawing|blueprint|diagram|brochure)\b/i;
const strip = (/** @type {any} */ html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
/* "Sierra" + trim "1500 Denali" → "Sierra 1500"; "F-150" stays "F-150". */
function modelName(/** @type {any} */ v){
  const m = String(v.model || '').trim(), t = String(v.trim || '').trim().split(/\s+/)[0] || '';
  return /^\d{3,4}(hd|xd)?$/i.test(t) && !m.toLowerCase().includes(t.toLowerCase()) ? m + ' ' + t : m;
}
const libKey = (/** @type {any} */ v) => slug(v.make) + '|' + slug(modelName(v));

/** @returns {Promise<any[]>} */
async function commonsSearch(/** @type {string} */ q, /** @type {number} */ limit){
  const params = new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrsearch: q + ' filetype:bitmap', gsrlimit: String(limit), prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '480', iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl', origin: '*' });
  const res = await httpFetch('https://commons.wikimedia.org/w/api.php?' + params.toString(), { headers: UA });
  if (!res.ok) throw new Error('Wikimedia Commons returned HTTP ' + res.status);
  /** @type {any} */ const j = await res.json();
  const pages = (j && j.query && j.query.pages) ? Object.values(j.query.pages) : [];
  /** @type {any[]} */ const out = [];
  pages.forEach((/** @type {any} */ p) => {
    const ii = p.imageinfo && p.imageinfo[0]; if (!ii || !/jpeg|png|webp/.test(ii.mime || '')) return;
    const md = ii.extmetadata || {}, title = String(p.title || '').replace(/^File:/, '').replace(/\.[a-z]+$/i, '');
    const w = ii.width || 0, big = w > 1280 && ii.thumburl ? String(ii.thumburl).replace(/\/\d+px-/, '/1280px-') : ii.url;
    out.push({
      source: 'Wikimedia Commons', title, index: p.index || 99, width: w, height: ii.height || 0,
      thumb: ii.thumburl || ii.url, url: big, pageUrl: ii.descriptionurl || '',
      author: strip(md.Artist && md.Artist.value).slice(0, 120) || 'Unknown author',
      license: strip(md.LicenseShortName && md.LicenseShortName.value) || 'see source', licenseUrl: strip(md.LicenseUrl && md.LicenseUrl.value)
    });
  });
  return out;
}
/** @returns {Promise<any[]>} */
async function nhtsaPhotos(/** @type {any} */ v){
  if (!v.year || !v.make || !v.model) return [];
  /** @type {any[]} */ const out = [];
  for (const model of [...new Set([modelName(v), String(v.model)])]) {
    try {
      const r = await httpFetch(`https://api.nhtsa.gov/SafetyRatings/modelyear/${encodeURIComponent(v.year)}/make/${encodeURIComponent(v.make)}/model/${encodeURIComponent(model)}?format=json`, { headers: UA });
      if (!r.ok) continue;
      /** @type {any} */ const j = await r.json();
      for (const it of (j.Results || []).slice(0, 4)) {
        const r2 = await httpFetch(`https://api.nhtsa.gov/SafetyRatings/VehicleId/${it.VehicleId}?format=json`, { headers: UA });
        if (!r2.ok) continue;
        /** @type {any} */ const j2 = await r2.json(); const x = (j2.Results || [])[0] || {};
        const pic = String(x.VehiclePicture || '');
        if (/^https?:/.test(pic) && !out.some(o => o.url === pic)) out.push({ source: 'NHTSA', title: x.VehicleDescription || it.VehicleDescription || '', index: 0, width: 0, height: 0, thumb: pic, url: pic, pageUrl: 'https://www.nhtsa.gov/ratings', author: 'U.S. National Highway Traffic Safety Administration', license: 'U.S. government work', licenseUrl: '' });
      }
      if (out.length) break;
    } catch (e) { /* NHTSA is a bonus; Commons still runs */ }
  }
  return out;
}

/* Candidate photos for one vehicle: NHTSA's photo first (exact model year), then the best Commons matches. */
export const findPhotos = webMethod(Permissions.Admin, async (/** @type {any} */ v) => {
  v = v || {};
  const make = String(v.make || '').trim(), model = modelName(v), year = String(v.year || '').trim(), custom = String(v.query || '').trim();
  if (!custom && (!make || !model)) return { ok: false, error: 'Add the make and model (or a VIN) first.', items: [] };
  const extra = String(v.trim || '').split(/\s+/).filter(w => !/^\d{3,4}(hd|xd)?$/i.test(w)).join(' ');
  const queries = custom ? [custom] : [...new Set([[year, make, model].filter(Boolean).join(' '), [make, model, extra].filter(Boolean).join(' '), make + ' ' + model])];
  /** @type {any[]} */ const items = []; const seen = new Set();
  if (!custom) (await nhtsaPhotos(v)).forEach(x => { seen.add(x.url); items.push(x); });
  const toks = (custom || model).toLowerCase().split(/[\s-]+/).filter(k => k && !/^\d{4}$/.test(k));
  let reached = false;
  for (const q of queries) {
    /** @type {any[]} */ let found = [];
    try { found = await commonsSearch(q, 40); reached = true; } catch (e) { if (!reached && !items.length) return { ok: false, error: 'Couldn’t reach Wikimedia Commons: ' + errMsg(e), items: [] }; }
    found.forEach(x => {
      if (seen.has(x.url) || SKIP.test(x.title) || (x.width && x.width < 640)) return;
      const t = x.title.toLowerCase();
      x.score = (year && t.includes(year) ? 4 : 0) + (toks.every(k => t.includes(k)) ? 3 : 0) + (make && t.includes(make.toLowerCase()) ? 1 : 0) + (/front|side|3\/4/.test(t) ? 1 : 0) - x.index / 100;
      seen.add(x.url); items.push(x);
    });
    if (items.length >= 24) break;
  }
  items.sort((a, b) => (b.source === 'NHTSA' ? 99 : b.score || 0) - (a.source === 'NHTSA' ? 99 : a.score || 0));
  return { ok: true, query: queries[0], items: items.slice(0, 30) };
});

/* The model library: one photo per make + model (+ series such as 1500/2500HD), with the year it was chosen for.
   list: [{ ref, year, make, model, trim }] → { [ref]: photo } for every vehicle with a match within 4 model years. */
export const matchLibrary = webMethod(Permissions.Admin, async (/** @type {any} */ list) => {
  const rows = (Array.isArray(list) ? list : []).filter(v => v && v.make && v.model);
  /** @type {Record<string, any>} */ const out = {};
  if (!rows.length) return out;
  const keys = [...new Set(rows.map(libKey))];
  /** @type {any[]} */ let items = [];
  try {
    for (let i = 0; i < keys.length; i += 50) {
      const r = await wixData.query(LIBRARY).hasSome('key', keys.slice(i, i + 50)).limit(1000).find(OPTS);
      items = items.concat(r.items);
    }
  } catch (e) { return { _error: 'The VehicleLibrary collection isn’t set up yet (' + errMsg(e) + ').' }; }
  rows.forEach(v => {
    const k = libKey(v), y = num(v.year), c = items.filter(it => it.key === k);
    if (!c.length) return;
    c.sort((a, b) => Math.abs(num(a.year) - y) - Math.abs(num(b.year) - y));
    const best = c[0];
    if (y && best.year && Math.abs(num(best.year) - y) > 4) return;   // probably a different generation: don't guess
    out[String(v.ref)] = { url: best.url, thumb: best.thumb || best.url, source: best.source, author: best.author, license: best.license, licenseUrl: best.licenseUrl, pageUrl: best.pageUrl, libYear: best.year || null };
  });
  return out;
});

export const saveToLibrary = webMethod(Permissions.Admin, async (/** @type {any} */ v, /** @type {any} */ photo) => {
  if (!v || !v.make || !v.model || !photo || !/^https?:\/\//.test(String(photo.url || ''))) throw new Error('Need the make, model and a photo link.');
  const key = libKey(v), year = Math.round(num(v.year)) || null;
  const fields = { key, year, title: [year, v.make, modelName(v)].filter(Boolean).join(' '), url: String(photo.url), thumb: String(photo.thumb || photo.url), source: String(photo.source || ''), author: String(photo.author || '').slice(0, 200), license: String(photo.license || '').slice(0, 100), licenseUrl: String(photo.licenseUrl || ''), pageUrl: String(photo.pageUrl || '') };
  const existing = await wixData.query(LIBRARY).eq('key', key).limit(100).find(OPTS);
  const same = existing.items.find((/** @type {any} */ it) => (num(it.year) || null) === year);
  if (same) await wixData.update(LIBRARY, Object.assign({}, same, fields), OPTS);
  else await wixData.insert(LIBRARY, fields, OPTS);
  return { ok: true, key, title: fields.title };
});

/* ---------- admin: who can sign in to each account's portal ---------- */
const portalUserOut = (/** @type {any} */ u) => ({ _id: u._id, accountId: u.accountId, email: u.email, name: u.name || '', title: u.title || '', status: u.status === 'disabled' ? 'disabled' : 'active', lastLoginAt: iso(u.lastLoginAt), loginCount: u.loginCount || 0, invitedAt: iso(u.invitedAt || u._createdDate) });
export const listPortalUsers = webMethod(Permissions.Admin, async (/** @type {any} */ accountId) => {
  try { return { ok: true, items: (await wixData.query(PORTAL).eq('accountId', String(accountId)).limit(100).find(OPTS)).items.map(portalUserOut) }; }
  catch (e) { return { ok: false, error: 'The PortalUsers collection isn’t set up yet (' + errMsg(e) + ').', items: [] }; }
});
export const addPortalUser = webMethod(Permissions.Admin, async (/** @type {any} */ accountId, /** @type {any} */ p) => {
  p = p || {};
  const email = clean(p.email).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Enter a valid email address.');
  const a = await wixData.get(ACCOUNTS, String(accountId), OPTS);
  if (!a) throw new Error('Account not found.');
  const dupe = (await wixData.query(PORTAL).eq('email', email).eq('accountId', a._id).find(OPTS)).items[0];
  if (dupe) throw new Error(email + ' already has access to this account.');
  const saved = await wixData.insert(PORTAL, { accountId: a._id, email, name: clean(p.name).slice(0, 120), title: clean(p.title).slice(0, 120), status: 'active', invitedAt: new Date(), loginCount: 0, lastLoginAt: null, contactPref: 'Email' }, OPTS);
  await logActivity(a._id, 'portal', 'Portal access added for ' + (saved.name ? saved.name + ' (' + email + ')' : email), {});
  return portalUserOut(saved);
});
export const setPortalUserStatus = webMethod(Permissions.Admin, async (/** @type {any} */ id, /** @type {any} */ status) => {
  const u = await wixData.get(PORTAL, String(id), OPTS);
  if (!u) throw new Error('That portal user no longer exists.');
  const saved = await wixData.update(PORTAL, Object.assign({}, u, { status: status === 'disabled' ? 'disabled' : 'active' }), OPTS);
  await logActivity(u.accountId, 'portal', 'Portal access ' + (saved.status === 'disabled' ? 'paused' : 'turned back on') + ' for ' + u.email, {});
  return portalUserOut(saved);
});
export const removePortalUser = webMethod(Permissions.Admin, async (/** @type {any} */ id) => {
  const u = await wixData.get(PORTAL, String(id), OPTS);
  if (!u) return { ok: true };
  await wixData.remove(PORTAL, u._id, OPTS);
  await logActivity(u.accountId, 'portal', 'Portal access removed for ' + u.email, {});
  return { ok: true };
});
/* Luke's answer, shown to the customer in their portal. */
export const replyToQuestion = webMethod(Permissions.Admin, async (/** @type {any} */ id, /** @type {any} */ reply) => {
  const cur = await wixData.get(QUESTIONS, String(id), OPTS);
  if (!cur) throw new Error('That question no longer exists.');
  const text = String(reply == null ? '' : reply).trim().slice(0, 5000);
  const next = Object.assign({}, cur, { reply: text, repliedAt: text ? new Date() : null, status: text ? 'answered' : cur.status, answeredAt: text ? new Date() : cur.answeredAt || null });
  const saved = await wixData.update(QUESTIONS, next, OPTS);
  if (text) { try { const r = await wixData.get(COLLECTION, cur.reportId, OPTS); if (r) await logActivity(r.accountId, 'reply', 'Replied to ' + (cur.name || 'the customer') + ': ' + (cur.subject || 'question'), { reportId: cur.reportId }); } catch (e) { /* ignore */ } }
  return Object.assign({}, saved, { _createdDate: iso(saved._createdDate), _updatedDate: iso(saved._updatedDate), answeredAt: iso(saved.answeredAt), repliedAt: iso(saved.repliedAt) });
});

/* =====================================================================
   MILEAGE UPDATES (admin)
   ===================================================================== */
/* Log odometer readings for an account. entries: [{ key, vin, name, odometer }], date 'YYYY-MM-DD'. */
export const logMileage = webMethod(Permissions.Admin, async (/** @type {any} */ accountId, /** @type {any} */ entries, /** @type {any} */ date) => {
  const a = await wixData.get(ACCOUNTS, String(accountId), OPTS);
  if (!a) throw new Error('Account not found.');
  try { return await insertMileage(a, entries, date, 'admin', 'Texas Pro Fleet'); }
  catch (e) { throw new Error('Couldn’t save the mileage. Is the MileageLog collection set up? (' + errMsg(e) + ')'); }
});
/* Remove a reading entered by mistake. */
export const deleteMileage = webMethod(Permissions.Admin, async (/** @type {any} */ id) => {
  const x = await wixData.get(MILEAGE, String(id), OPTS);
  if (!x) return { ok: true };
  await wixData.remove(MILEAGE, x._id, OPTS);
  await logActivity(x.accountId, 'mileage', 'Mileage reading removed: ' + (x.vehicleName || x.vin || 'vehicle') + ' ' + num(x.odometer).toLocaleString('en-US') + ' mi', {});
  return { ok: true };
});
/* Latest reading per vehicle, for "Apply mileage" in the report editor. */
export const getMileageFor = webMethod(Permissions.Admin, async (/** @type {any} */ accountId) => latestMileage(accountId));


/* =====================================================================
   WARRANTY TERMS (the Warranty tab): Luke's editable table of basic and powertrain coverage by make
   ===================================================================== */
const termOut = (/** @type {any} */ t) => Object.assign(warrantyRow(t), { _id: t._id || '' });
async function allTerms(){
  const items = await allItems(WARRANTY, q => q.ascending('order'));
  return items.map(termOut);
}
async function seedTerms(){
  const rows = DEFAULT_WARRANTY.map(t => warrantyRow(t));
  for (let i = 0; i < rows.length; i += 100) await wixData.bulkInsert(WARRANTY, rows.slice(i, i + 100), OPTS);
}

/* The table, seeded with the built-in terms the first time. If the collection doesn't exist yet,
   the built-in terms are returned read-only with a setup message. */
export const listWarrantyTerms = webMethod(Permissions.Admin, async () => {
  try {
    let terms = await allTerms();
    if (!terms.length) { await seedTerms(); terms = await allTerms(); }
    return { setup: '', terms };
  } catch (e) {
    return { setup: 'The WarrantyTerms collection isn’t set up yet (' + errMsg(e) + '). Showing the built-in table; changes can’t be saved until it exists.', terms: DEFAULT_WARRANTY.map(t => termOut(t)) };
  }
});

export const saveWarrantyTerm = webMethod(Permissions.Admin, async (/** @type {any} */ term) => {
  const row = warrantyRow(term);
  if (!row.make) throw new Error('Enter a make.');
  if (!row.basicYears && !row.ptYears) throw new Error('Enter the years for basic or powertrain coverage.');
  if (term && term._id) {
    const it = await wixData.get(WARRANTY, String(term._id), OPTS);
    if (!it) throw new Error('That row no longer exists.');
    return termOut(await wixData.update(WARRANTY, Object.assign(it, row), OPTS));
  }
  if (!row.order) { const last = await wixData.query(WARRANTY).descending('order').limit(1).find(OPTS); row.order = last.items.length ? num(last.items[0].order) + 1 : 0; }
  return termOut(await wixData.insert(WARRANTY, row, OPTS));
});

export const deleteWarrantyTerm = webMethod(Permissions.Admin, async (/** @type {string} */ id) => {
  await wixData.remove(WARRANTY, String(id), OPTS);
  return { ok: true };
});

/* Import from a spreadsheet: 'replace' swaps the whole table; 'merge' updates rows with the same
   make + models + fuel + years and adds the rest. */
export const importWarrantyTerms = webMethod(Permissions.Admin, async (/** @type {any[]} */ rows, /** @type {string} */ mode) => {
  const good = (Array.isArray(rows) ? rows : []).map(r => warrantyRow(r)).filter(r => r.make && (r.basicYears || r.ptYears)).slice(0, 1000);
  if (!good.length) throw new Error('No usable rows: each row needs a make and the years for basic or powertrain coverage.');
  const key = (/** @type {any} */ r) => [r.make, r.models, r.fuel, r.minYear, r.maxYear].map(x => String(x == null ? '' : x).toLowerCase()).join('|');
  const existing = await allItems(WARRANTY, q => q.ascending('order'));
  let added = 0, updated = 0;
  if (mode === 'replace') {
    const ids = existing.map((/** @type {any} */ x) => x._id);
    for (let i = 0; i < ids.length; i += 100) await wixData.bulkRemove(WARRANTY, ids.slice(i, i + 100), OPTS);
    good.forEach((r, i) => { r.order = i; });
    for (let i = 0; i < good.length; i += 100) await wixData.bulkInsert(WARRANTY, good.slice(i, i + 100), OPTS);
    added = good.length;
  } else {
    /** @type {Record<string, any>} */
    const by = {}; existing.forEach((/** @type {any} */ x) => { by[key(x)] = x; });
    let order = existing.reduce((/** @type {number} */ a, /** @type {any} */ x) => Math.max(a, num(x.order)), 0) + 1;
    for (const r of good) {
      const hit = by[key(r)];
      if (hit) { r.order = hit.order; await wixData.update(WARRANTY, Object.assign(hit, r), OPTS); updated++; }
      else { r.order = order++; await wixData.insert(WARRANTY, r, OPTS); added++; }
    }
  }
  return { added, updated, terms: await allTerms() };
});

export const resetWarrantyTerms = webMethod(Permissions.Admin, async () => {
  const existing = await allItems(WARRANTY, q => q);
  const ids = existing.map((/** @type {any} */ x) => x._id);
  for (let i = 0; i < ids.length; i += 100) await wixData.bulkRemove(WARRANTY, ids.slice(i, i + 100), OPTS);
  await seedTerms();
  return { terms: await allTerms() };
});


/* =====================================================================
   ADD A VEHICLE FROM THE ACCOUNT PAGE
   Appends one vehicle to the account's current report (the newest published one, otherwise the newest
   draft, or the report you pick). Published reports stay published with the same link and PIN, so the
   customer sees the vehicle right away. With no report yet, a draft is created for the account.
   ===================================================================== */
const VEH_KEYS = ['vin', 'year', 'make', 'model', 'trim', 'color', 'role', 'fuel', 'odometer', 'annualMiles', 'condition', 'acqDate', 'boughtNew', 'acqPrice', 'finance', 'lender', 'payment', 'payoff', 'monthsLeft', 'rate', 'value', 'depRate',
  'inService', 'basicEnd', 'basicMiles', 'warrantyEnd', 'warrantyMiles', 'maintenance', 'insurance', 'fuelCpm', 'rec', 'reason', 'priority', 'reviewDate', 'owner', 'notes',
  'photo', 'photoThumb', 'photoSource', 'bodyClass', 'gvwr', 'drive', 'engine', 'cab', 'series', 'warrantyEst', 'basicEst'];
function vehicleRow(/** @type {any} */ v){
  /** @type {Record<string, any>} */ const r = {};
  VEH_KEYS.forEach(k => { const x = v && v[k]; r[k] = typeof x === 'number' ? (isFinite(x) ? x : '') : x == null ? '' : String(x).slice(0, k === 'notes' || k === 'reason' || /Est$/.test(k) ? 900 : 400); });
  const c = v && v.photoCredit;
  if (c && typeof c === 'object') r.photoCredit = { source: clean(c.source), author: clean(c.author), license: clean(c.license), licenseUrl: clean(c.licenseUrl), pageUrl: clean(c.pageUrl) };
  r.vin = String(r.vin || '').toUpperCase().replace(/\s/g, '');
  return r;
}
export const addAccountVehicle = webMethod(Permissions.Admin, async (/** @type {string} */ accountId, /** @type {any} */ vehicle, /** @type {string} */ reportId) => {
  const a = await wixData.get(ACCOUNTS, String(accountId), OPTS);
  if (!a) throw new Error('Account not found.');
  const row = vehicleRow(vehicle);
  if (!row.vin && !(row.year && row.make && row.model)) throw new Error('Add a VIN, or the year, make and model.');
  if (!/^add/i.test(row.rec) && !(num(row.value) > 0)) throw new Error('Enter the wholesale value.');
  const name = [row.year, row.make, row.model, row.trim].filter(Boolean).join(' ') || row.vin;
  const reps = await allItems(COLLECTION, q => q.eq('accountId', a._id));
  const newest = (/** @type {any[]} */ xs) => xs.sort((x, y) => (dayOf(y.preparedDate) || new Date(0)).getTime() - (dayOf(x.preparedDate) || new Date(0)).getTime() || new Date(y._updatedDate).getTime() - new Date(x._updatedDate).getTime())[0];
  let it = reportId ? reps.find((/** @type {any} */ r) => r._id === String(reportId)) : null;
  if (reportId && !it) throw new Error('That report doesn’t belong to this account.');
  if (!it) it = newest(reps.filter((/** @type {any} */ r) => r.status === 'published')) || newest(reps.slice());
  if (it) {
    const data = it.data && typeof it.data === 'object' ? it.data : {};
    data.vehicles = Array.isArray(data.vehicles) ? data.vehicles : [];
    if (row.vin && data.vehicles.some((/** @type {any} */ v) => v && String(v.vin || '').toUpperCase() === row.vin)) throw new Error('VIN ' + row.vin + ' is already in this report.');
    data.vehicles.push(row);
    if (JSON.stringify(data).length > 450000) throw new Error('This report is too large to add more vehicles. Start a new report.');
    it.data = data; Object.assign(it, totals(data));
    const saved = await wixData.update(COLLECTION, it, OPTS);
    await logActivity(a._id, 'report', `Vehicle added: ${name}`, { reportId: saved._id });
    return { reportId: saved._id, status: saved.status, preparedDate: iso(saved.preparedDate), created: false, vehicles: data.vehicles.length, name };
  }
  const now = new Date(), day = now.toISOString().slice(0, 10);
  const data = { company: a.company, preparedFor: [a.contactName, a.contactTitle].filter(Boolean).join(', '), preparedBy: 'Texas Pro Fleet', preparedDate: day, business: {}, vehicles: [row], opportunities: [], actions: [] };
  const saved = await wixData.insert(COLLECTION, Object.assign({
    title: 'Fleet Evaluation & Strategy Report', company: a.company, contactName: clean(a.contactName), contactEmail: clean(a.contactEmail), preparedDate: now, data,
    accountId: a._id, status: 'draft', shareEnabled: true, shareToken: newToken(), pin: newPin(), failedPins: 0, lockedUntil: null, viewCount: 0
  }, totals(data)), OPTS);
  await logActivity(a._id, 'report', `Vehicle added: ${name} (new draft report)`, { reportId: saved._id });
  return { reportId: saved._id, status: 'draft', preparedDate: day, created: true, vehicles: 1, name };
});

/* Edit or remove one vehicle of an account's report from the account page.
   `index` is the vehicle's position in the report; `match` (its VIN, or "year make model") guards against
   editing the wrong row if the report changed since the page loaded. */
async function acctReport(/** @type {string} */ accountId, /** @type {string} */ reportId){
  const it = await getItem(reportId);
  if (String(it.accountId || '') !== String(accountId)) throw new Error('That report doesn’t belong to this account.');
  it.data = it.data && typeof it.data === 'object' ? it.data : {};
  it.data.vehicles = Array.isArray(it.data.vehicles) ? it.data.vehicles : [];
  return it;
}
const rowMatch = (/** @type {any} */ r) => r ? (String(r.vin || '').toUpperCase() || [r.year, r.make, r.model].filter(Boolean).join(' ').toLowerCase()) : '';
function checkRow(/** @type {any} */ it, /** @type {number} */ index, /** @type {string} */ match){
  const r = it.data.vehicles[index];
  if (!r || (match != null && rowMatch(r) !== String(match))) throw new Error('This vehicle changed since the page loaded. Refresh the page and try again.');
  return r;
}
export const updateAccountVehicle = webMethod(Permissions.Admin, async (/** @type {string} */ accountId, /** @type {string} */ reportId, /** @type {number} */ index, /** @type {string} */ match, /** @type {any} */ vehicle) => {
  const it = await acctReport(accountId, reportId), old = checkRow(it, +index, match);
  const row = Object.assign({}, old, vehicleRow(Object.assign({}, old, vehicle)));
  if (!row.vin && !(row.year && row.make && row.model)) throw new Error('Add a VIN, or the year, make and model.');
  if (!/^add/i.test(row.rec) && !(num(row.value) > 0)) throw new Error('Enter the wholesale value.');
  if (row.vin && row.vin !== String(old.vin || '').toUpperCase() && it.data.vehicles.some((/** @type {any} */ v, /** @type {number} */ i) => i !== +index && v && String(v.vin || '').toUpperCase() === row.vin)) throw new Error('VIN ' + row.vin + ' is already in this report.');
  it.data.vehicles[+index] = row; Object.assign(it, totals(it.data));
  const saved = await wixData.update(COLLECTION, it, OPTS);
  const name = [row.year, row.make, row.model, row.trim].filter(Boolean).join(' ') || row.vin;
  const changed = Object.keys(vehicle || {}).filter(k => String(vehicle[k] == null ? '' : vehicle[k]) !== String(old[k] == null ? '' : old[k]) && !/Est$|^photo/.test(k));
  if (changed.length) await logActivity(accountId, 'report', `Vehicle updated: ${name}` + (changed.includes('rec') ? ` (now ${row.rec})` : ''), { reportId: saved._id });
  return { ok: true, status: saved.status, match: rowMatch(row), name };
});
export const removeAccountVehicle = webMethod(Permissions.Admin, async (/** @type {string} */ accountId, /** @type {string} */ reportId, /** @type {number} */ index, /** @type {string} */ match) => {
  const it = await acctReport(accountId, reportId), old = checkRow(it, +index, match);
  it.data.vehicles.splice(+index, 1); Object.assign(it, totals(it.data));
  const saved = await wixData.update(COLLECTION, it, OPTS);
  const name = [old.year, old.make, old.model, old.trim].filter(Boolean).join(' ') || old.vin;
  await logActivity(accountId, 'report', `Vehicle removed: ${name}`, { reportId: saved._id });
  return { ok: true, status: saved.status, vehicles: it.data.vehicles.length };
});