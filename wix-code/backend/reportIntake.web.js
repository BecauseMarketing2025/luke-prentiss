/* =====================================================================
   backend/reportIntake.web.js  ·  Texas Pro Fleet · "Begin your report"
   ---------------------------------------------------------------------
   Public method: submitReportIntake(payload)   (Permissions.Anyone)
   Called by the Home page code when a visitor finishes the "Begin your report" form.
   What it does, in order:
     1. Validates and trims everything (nothing from the browser is trusted).
     2. Finds the company's CRM account by name, or creates one (stage: prospect).
     3. Creates a DRAFT Fleet Report on that account with every vehicle they entered.
        It is never published and never shared: Luke reviews it in the Report Builder,
        adds values and recommendations, then publishes and sends it himself.
     4. Logs it on the account's activity feed and adds a Leads row (so your existing
        new-lead email automation notifies Luke).
   Uses only collections and fields that already exist: FleetReports, Accounts, AccountActivity, Leads.
   Abuse protection: honeypot, size caps, 3 submissions per email per hour, 40 per hour site-wide.
   The visitor gets back { ok } only: no ids, share links or PINs.
   ===================================================================== */
import { Permissions, webMethod } from 'wix-web-module';
import wixData from 'wix-data';
import crypto from 'crypto';
import { COLLECTION, ACCOUNTS, OPTS, logActivity, allItems } from 'backend/fleetCore';

const LEADS = 'Leads';
const TITLE = 'Fleet Evaluation & Strategy Report · Intake';
const MAX_VEHICLES = 40;
const PER_EMAIL_HOUR = 3;
const PER_SITE_HOUR = 40;

const txt = (/** @type {any} */ s, /** @type {number} */ n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const digits = (/** @type {any} */ s) => String(s == null ? '' : s).replace(/[^0-9.]/g, '').slice(0, 12);
const normCo = (/** @type {any} */ s) => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').replace(/\b(llc|inc|co|corp|corporation|company|ltd|lp|llp)\b/g, ' ').replace(/\s+/g, ' ').trim();
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const FINANCE = ['Owned', 'Financed', 'Leased'];
const COUNTS = ['1', '2–5', '6–15', '16–25', '26–100', 'More than 100'];

/** @param {any} v */
function cleanVehicle(v){
  v = v || {};
  const vin = txt(v.vin, 17).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const year = digits(v.year).slice(0, 4);
  const make = txt(v.make, 40), model = txt(v.model, 60);
  if (!vin && !(year && make && model)) return null;                       // need a VIN, or year + make + model
  const finance = FINANCE.includes(v.finance) ? v.finance : 'Owned';
  const row = {
    vin, year, make, model, trim: '', role: txt(v.role, 80),
    odometer: digits(v.odometer), annualMiles: digits(v.annualMiles),
    finance, lender: '', payment: digits(v.payment), payoff: finance === 'Owned' ? '' : digits(v.payoff),
    value: '', rec: '', reason: '', notes: txt(v.notes, 300)
  };
  return row;
}

async function run(/** @type {any} */ p){
  p = p && typeof p === 'object' ? p : {};
  if (txt(p.website, 100)) return { ok: true };                              // honeypot: bots fill the hidden field; pretend success

  const company = txt(p.company, 120), name = txt(p.name, 100), phone = txt(p.phone, 40), email = txt(p.email, 254).toLowerCase();
  if (!company || !name || !phone || !EMAIL.test(email)) throw new Error('F:Please complete your name, company, phone and a valid email.');
  const list = Array.isArray(p.vehicles) ? p.vehicles.slice(0, MAX_VEHICLES) : [];
  const vehicles = list.map(cleanVehicle).filter(Boolean);
  if (!vehicles.length) throw new Error('F:Add at least one vehicle (a VIN, or the year, make and model).');

  const since = new Date(Date.now() - 3600000);
  const mine = await wixData.query(COLLECTION).eq('contactEmail', email).eq('title', TITLE).ge('_createdDate', since).count(OPTS);
  if (mine >= PER_EMAIL_HOUR) throw new Error('F:We already have your request. Luke will be in touch shortly.');
  const site = await wixData.query(COLLECTION).eq('title', TITLE).ge('_createdDate', since).count(OPTS);
  if (site >= PER_SITE_HOUR) throw new Error('F:We’re getting a lot of requests right now. Please call us or try again shortly.');

  const count = COUNTS.includes(p.vehicleCount) ? p.vehicleCount : '';
  const timing = txt(p.timing, 60), changing = txt(p.changing, 1200);

  // account: reuse an existing one for this company; never change its contact details or stage
  const key = normCo(company);
  const accounts = await allItems(ACCOUNTS);
  let account = accounts.find((/** @type {any} */ a) => normCo(a.company) === key);
    if (!account) {
    account = await wixData.insert(ACCOUNTS, { company, stage: 'prospect', contactName: name, contactEmail: email, contactPhone: phone, lastContact: new Date() }, OPTS);
  }

  const day = new Date().toISOString().slice(0, 10);
  const data = {
    company, preparedFor: name, preparedBy: 'Texas Pro Fleet', preparedDate: day, business: {},
    vehicles, opportunities: [], actions: [],
    intake: { source: 'website', submittedAt: new Date().toISOString(), contact: { name, email, phone }, vehicleCount: count, timing, changing }
  };
  const saved = await wixData.insert(COLLECTION, {
    title: TITLE, company, contactName: name, contactEmail: email, preparedDate: new Date(), data,
    vehicleCount: vehicles.length, totalValue: 0, netEquity: 0,
    accountId: account._id, status: 'draft', shareEnabled: true,
    shareToken: crypto.randomBytes(16).toString('hex'), pin: String(crypto.randomInt(0, 1000000)).padStart(6, '0'),
    failedPins: 0, lockedUntil: null, viewCount: 0
  }, OPTS);

  await logActivity(account._id, 'report', `Report intake from the website: ${vehicles.length} vehicle${vehicles.length === 1 ? '' : 's'} (${name}). Draft created. Review, add values and recommendations, then publish.`, { reportId: saved._id });

  // Leads row → fires your existing "new lead" email automation (best effort: never blocks the customer)
  try {
    await wixData.insert(LEADS, {
      form: 'report_intake', name, company, phone, email, vehicleCount: count || String(vehicles.length), timing, changing: changing.slice(0, 500),
      preference: '', vehicle: '', mileage: '', annualMiles: '', payoff: '', page: 'home', utm: JSON.stringify(p.utm && typeof p.utm === 'object' ? p.utm : {}), submittedAt: new Date()
    }, OPTS);
  } catch (e) { /* Leads collection missing or full: the draft report already exists */ }

  return { ok: true };
}

/* Validation problems come back as { ok:false, error } with a plain-English message.
   Anything unexpected is logged for the site owner and the visitor gets a generic message (no internals leak). */
export const submitReportIntake = webMethod(Permissions.Anyone, async (/** @type {any} */ p) => {
  try { return await run(p); }
  catch (e) {
    const m = String((e && e.message) || '');
    if (m.startsWith('F:')) return { ok: false, error: m.slice(2) };
    console.error('submitReportIntake failed', e);
    return { ok: false, error: 'Something went wrong on our end. Please call us and we’ll take it from here.' };
  }
});
