// =====================================================================
// LUKE PRENTISS · HOMEPAGE — Wix Studio page code (Velo)
// Paste this whole file into the Home page's code panel in Wix Studio.
//
// Setup (one time):
//   1. Give the HTML embed the ID  html1  (Properties panel), or change EMBED_ID below.
//   2. Create a CMS collection named  Leads  with these fields (all Text unless noted):
//        form, name, company, phone, email, vehicleCount, timing, changing, preference,
//        vehicle, mileage, annualMiles, payoff, page, utm, submittedAt (Date and Time)
//   3. Set the Leads collection permissions so that "Anyone" can ADD items
//      (and only Admin can read, update or delete).
//   3b. NEW: also create backend/reportIntake.web.js (Code panel -> Backend) for "Begin your report".
//   4. Add a Wix Automation (or a backend data hook) on new Leads items to email Luke
//      and send the visitor's confirmation.
// =====================================================================

import wixData from 'wix-data';
import wixLocation from 'wix-location';
import wixWindowFrontend from 'wix-window-frontend';
import { submitReportIntake } from 'backend/reportIntake.web';

const EMBED_ID = '#html1';
const COLLECTION = 'Leads';

$w.onReady(function () {
    const embed = $w(EMBED_ID);

    embed.onMessage(async (event) => {
        const msg = event.data;
        if (!msg || typeof msg !== 'object') return;

        switch (msg.type) {

            // A form was submitted inside the embed
            case 'lp-lead': {
                const d = msg.data || {};
                const item = {
                    form: msg.form || '',
                    name: d.name || '',
                    company: d.company || '',
                    phone: d.phone || '',
                    email: d.email || '',
                    vehicleCount: d.vehicle_count || '',
                    timing: d.timing || '',
                    changing: d.changing || '',
                    preference: d.preference || '',
                    vehicle: d.vehicle || '',
                    mileage: d.mileage || '',
                    annualMiles: d.annual_miles || '',
                    payoff: d.payoff || '',
                    page: msg.page || 'home',
                    utm: JSON.stringify(msg.utm || {}),
                    submittedAt: new Date()
                };
                try {
                    await wixData.insert(COLLECTION, item);
                    embed.postMessage({ type: 'lp-lead-ack', id: msg.id, ok: true });
                    safeTrack('lead_submit', { form: item.form });
                } catch (err) {
                    console.error('Lead insert failed', err);
                    embed.postMessage({ type: 'lp-lead-ack', id: msg.id, ok: false });
                }
                break;
            }

            // "Begin your report": the visitor's fleet details. The backend creates a draft report + CRM account for Luke to review.
            case 'lp-intake': {
                try {
                    const r = await submitReportIntake(msg.data || {});
                    embed.postMessage({ type: 'lp-intake-ack', id: msg.id, ok: !!(r && r.ok), error: r && r.error ? r.error : '' });
                    if (r && r.ok) safeTrack('report_intake_submit', { vehicles: ((msg.data || {}).vehicles || []).length });
                } catch (err) {
                    console.error('Report intake failed', err);
                    embed.postMessage({ type: 'lp-intake-ack', id: msg.id, ok: false, error: '' });
                }
                break;
            }

            // A link inside the embed points to another page on the site
            case 'lp-nav': {
                if (msg.path) wixLocation.to(msg.path);
                break;
            }

            // Analytics events from the embed (cta_click, path_select, equity_slider_use, ...)
            case 'lp-event': {
                safeTrack(msg.event, msg.detail);
                break;
            }

            // The embed reports its full height. Set the HTML embed's height in the editor to at least this value.
            case 'lp-height': {
                console.log('Homepage embed content height:', msg.height, 'px');
                break;
            }

            default:
                break;
        }
    });
});

function safeTrack(eventName, detail) {
    try {
        wixWindowFrontend.trackEvent('CustomEvent', {
            eventCategory: 'homepage',
            eventAction: eventName,
            eventLabel: detail ? JSON.stringify(detail) : ''
        });
    } catch (e) {
        // analytics must never block the page
    }
}
