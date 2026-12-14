/* =====================================================================
   CUSTOMER PORTAL · backend/portal.web.js
   Used only by the "My Fleet" page. Customers sign in with Wix Members; every call
   checks that the signed-in email has been given access to the account in the Fleet CRM.
   Kept in its own file so the Report Builder never depends on the Members app.
   ===================================================================== */
import { Permissions, webMethod } from 'wix-web-module';
import wixData from 'wix-data';
import { currentMember } from 'wix-members-backend';
import { COLLECTION, ACCOUNTS, QUESTIONS, PORTAL, SCHEDULES, OPTS, iso, clean, dayOf, metricsOf, historyFor, allItems, logActivity, insertQuestion, latestMileage, insertMileage, odometerHistory } from 'backend/fleetCore';

/* Shown on the customer's "Your advisor" card. */
const ADVISOR = { name: 'Luke Prentiss', title: 'Fleet Strategy Advisor', company: 'Texas Pro Fleet', website: 'TexasProFleet.com', phone: '713.715.4653', email: 'luke.prentiss@dmautoleasing.com',
  photo: 'https://static.wixstatic.com/media/d12b1c_8e2ded6bc2f64692972f861e42fff7aa~mv2.png' };
const PORTAL_GAP_HOURS = 6;    // sign-ins within this many hours count as one visit in the timeline

/* Who is signed in, and which accounts they can see. */
/** @returns {Promise<any>} */
async function portalMe(){
  /** @type {any} */ let m = null;
  try { m = await currentMember.getMember({ fieldsets: ['FULL'] }); } catch (e) { m = null; }
  if (!m) return { error: 'signed_out' };
  const email = String(m.loginEmail || '').trim().toLowerCase();
  const cd = m.contactDetails || {};
  const memberName = [cd.firstName, cd.lastName].filter(Boolean).join(' ') || (m.profile && m.profile.nickname) || '';
  if (m.status && m.status !== 'APPROVED') return { error: 'pending', email, memberName };
  /** @type {any[]} */ let links = [];
  try { links = (await wixData.query(PORTAL).eq('email', email).limit(50).find(OPTS)).items.filter((/** @type {any} */ x) => x.status !== 'disabled'); }
  catch (e) { return { error: 'not_set_up', email, memberName }; }
  if (!email || !links.length) return { error: 'not_linked', email, memberName };
  return { member: m, email, memberName, links };
}
const profileOut = (/** @type {any} */ u, /** @type {string} */ memberName) => ({ email: u.email, name: u.name || memberName || '', title: u.title || '', phone: u.phone || '', contactPref: u.contactPref || 'Email' });
/** @returns {Promise<any>} */
async function portalAccount(/** @type {any} */ me, /** @type {any} */ accountId, /** @type {boolean} */ strict = false){
  const found = me.links.find((/** @type {any} */ x) => x.accountId === accountId);
  if (strict && !found) throw new Error('not_found');
  const link = found || me.links[0];
  const a = await wixData.get(ACCOUNTS, link.accountId, OPTS);
  if (!a) throw new Error('This account is no longer available.');
  return { link, a };
}
async function publishedFor(/** @type {string} */ accountId){
  const items = await allItems(COLLECTION, q => q.eq('accountId', accountId));
  const day = (/** @type {any} */ d) => (dayOf(d) || new Date(0)).toISOString().slice(0, 10);
  return items.filter(it => it.status === 'published' && it.shareEnabled !== false)
    .sort((x, y) => day(y.preparedDate).localeCompare(day(x.preparedDate)) || (new Date(y._updatedDate).getTime() - new Date(x._updatedDate).getTime()));
}
const cleanData = (/** @type {any} */ it) => { const d = Object.assign({}, it.data || {}); d.vehicles = (d.vehicles || []).map((/** @type {any} */ v) => { const c = Object.assign({}, v); delete c.notes; return c; }); return d; };
const questionOut = (/** @type {any} */ x) => ({ _id: x._id, created: iso(x._createdDate), subject: x.subject || '', topic: x.topic || '', questionType: x.questionType || '', vehicleName: x.vehicleName || '', section: x.section || '', name: x.name || '', message: x.message || '', status: x.status === 'answered' ? 'answered' : x.status === 'archived' ? 'answered' : 'open', reply: x.reply || '', repliedAt: iso(x.repliedAt), reportId: x.reportId || '' });

/* Everything the customer's dashboard needs, for one of their accounts. */
export const getPortal = webMethod(Permissions.SiteMember, async (/** @type {any} */ accountId) => {
  const me = await portalMe();
  if (me.error) return { ok: false, error: me.error, email: me.email || '', memberName: me.memberName || '', advisor: ADVISOR };
  const { link, a } = await portalAccount(me, accountId);
  // remember the sign-in (and show it on Luke's timeline once per visit)
  try {
    const last = link.lastLoginAt ? new Date(link.lastLoginAt).getTime() : 0;
    if (Date.now() - last > PORTAL_GAP_HOURS * 3600000) {
      const next = Object.assign({}, link, { lastLoginAt: new Date(), loginCount: (link.loginCount || 0) + 1, memberId: me.member._id, name: link.name || me.memberName });
      await wixData.update(PORTAL, next, OPTS);
      await logActivity(a._id, 'portal', (next.name || me.email) + ' signed in to the portal', {});
    }
  } catch (e) { /* never block the customer */ }
  const pubs = await publishedFor(a._id);
  const latest = pubs[0] || null;
  /** @type {any[]} */ let questions = [];
  try { const ids = (await allItems(COLLECTION, q => q.eq('accountId', a._id))).map(r => r._id); if (ids.length) questions = (await wixData.query(QUESTIONS).hasSome('reportId', ids).descending('_createdDate').limit(100).find(OPTS)).items.map(questionOut); } catch (e) { /* not set up */ }
  const accounts = [];
  for (const l of me.links) { try { const x = await wixData.get(ACCOUNTS, l.accountId, OPTS); if (x) accounts.push({ _id: x._id, company: x.company }); } catch (e) { /* skip */ } }
  return {
    ok: true,
    profile: profileOut(link, me.memberName),
    account: { _id: a._id, company: a.company || '', address: a.address || '', contactName: a.contactName || '', contactEmail: a.contactEmail || '', contactPhone: a.contactPhone || '' },
    accounts,
    advisor: Object.assign({}, ADVISOR, { name: ADVISOR.name || (latest && latest.data && latest.data.preparedBy) || 'Texas Pro Fleet' }),
    reports: pubs.map(it => ({ _id: it._id, title: it.title || 'Fleet Evaluation & Strategy Report', date: iso(it.preparedDate), m: metricsOf(it.data || {}, it.preparedDate) })),
    latest: latest ? { _id: latest._id, date: iso(latest.preparedDate), data: cleanData(latest) } : null,
    mileage: { schedule: SCHEDULES.includes(a.mileageSchedule) ? a.mileageSchedule : 'quarterly', latest: await latestMileage(a._id), history: await odometerHistory(a._id, pubs) },
    questions
  };
});

/* One full report (with its history) for the report viewer. */
export const getPortalReport = webMethod(Permissions.SiteMember, async (/** @type {any} */ accountId, /** @type {any} */ reportId) => {
  const me = await portalMe();
  if (me.error) return { ok: false, error: me.error };
  const { a } = await portalAccount(me, accountId);
  const it = (await publishedFor(a._id)).find(x => x._id === String(reportId));
  if (!it) return { ok: false, error: 'not_found' };
  const data = cleanData(it);
  try { data._history = await historyFor(a._id, it.preparedDate || data.preparedDate, it._id); } catch (e) { data._history = null; }
  return { ok: true, report: { _id: it._id, date: iso(it.preparedDate), data } };
});

/* A question from the portal: tied to the latest published report so it shows up with the right context. */
export const portalAsk = webMethod(Permissions.SiteMember, async (/** @type {any} */ accountId, /** @type {any} */ q) => {
  const me = await portalMe();
  if (me.error) return { ok: false, error: me.error };
  /** @type {any} */ let acc;
  try { acc = await portalAccount(me, accountId, true); } catch (e) { return { ok: false, error: 'not_found' }; }
  const { link, a } = acc;
  const it = (await publishedFor(a._id))[0];
  if (!it) return { ok: false, error: 'no_report' };
  q = Object.assign({}, q || {});
  q.email = q.email || me.email; q.name = q.name || link.name || me.memberName;
  return insertQuestion(it, q, ' (portal)');
});

export const savePortalProfile = webMethod(Permissions.SiteMember, async (/** @type {any} */ p) => {
  const me = await portalMe();
  if (me.error) return { ok: false, error: me.error };
  p = p || {};
  const fields = { name: clean(p.name).slice(0, 120), title: clean(p.title).slice(0, 120), phone: clean(p.phone).slice(0, 40), contactPref: ['Email', 'Phone call', 'Text message'].includes(p.contactPref) ? p.contactPref : 'Email' };
  if (!fields.name) return { ok: false, error: 'missing_name' };
  for (const l of me.links) await wixData.update(PORTAL, Object.assign({}, l, fields), OPTS);
  return { ok: true, profile: profileOut(Object.assign({}, me.links[0], fields), me.memberName) };
});

/* The customer updates odometer readings (one or many vehicles at once). */
export const portalLogMileage = webMethod(Permissions.SiteMember, async (/** @type {any} */ accountId, /** @type {any} */ entries, /** @type {any} */ date) => {
  const me = await portalMe();
  if (me.error) return { ok: false, error: me.error };
  /** @type {any} */ let acc;
  try { acc = await portalAccount(me, accountId, true); } catch (e) { return { ok: false, error: 'not_found' }; }
  try { return await insertMileage(acc.a, entries, date, 'portal', acc.link.name || me.memberName || me.email); }
  catch (e) { return { ok: false, error: 'not_set_up' }; }
});