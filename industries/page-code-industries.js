// =====================================================================
// TEXAS PRO FLEET · INDUSTRIES · page code (Velo)
// Paste this SAME code into BOTH dynamic pages:
//   • Industries (List)   URL: /industries
//   • Industries (Item)   URL: /industries/{slug}
// Each page has one HTML embed with the ID  html1  showing industries-embed.html.
// Content comes from the Industries CMS collection; edit it there and the pages update.
// Leads from the form go into the same Leads collection as the home page.
// =====================================================================

import wixData from 'wix-data';
import wixLocationFrontend from 'wix-location-frontend';
import wixSeoFrontend from 'wix-seo-frontend';
import wixWindowFrontend from 'wix-window-frontend';

const EMBED_ID = '#html1';
const COLLECTION = 'Industries';
const LEADS = 'Leads';

$w.onReady(async function () {
    const embed = $w(EMBED_ID);

    // which industry this is: the last part of the address (empty on the list page)
    const path = wixLocationFrontend.path || [];
    const last = String(path[path.length - 1] || '').toLowerCase();

    let items = [];
    try {
        const res = await wixData.query(COLLECTION).ascending('order').limit(100).find();
        items = res.items.filter(x => x.live !== false);
    } catch (err) {
        console.error('Industries query failed', err);
    }
    // match on the slug, the address Wix built for the dynamic page, or the item ID, so the page always finds its industry
    const tail = v => String(v || '').toLowerCase().replace(/\/+$/, '').split('/').pop();
    const current = last ? items.find(x => x.slug === last || tail(x['link-industries-title']) === last || tail(x['link-industries-slug']) === last || x._id === last) : null;
    const payload = { type: 'ind-data', mode: current ? 'item' : 'list', slug: current ? current.slug : '', items };

    // search engines read the page title and description from here
    try {
        if (current) {
            wixSeoFrontend.setTitle(`${current.title} Fleet Leasing in Texas | Texas Pro Fleet`);
            wixSeoFrontend.setMetaTags([{ name: 'description', content: current.seoDescription || current.intro || '' }]);
        } else {
            wixSeoFrontend.setTitle('Industries We Serve | Texas Pro Fleet');
            wixSeoFrontend.setMetaTags([{ name: 'description', content: 'Fleet leasing and vehicle planning for ' + items.length + ' Texas industries, from roofing and HVAC to oilfield services, home health and delivery.' }]);
        }
    } catch (e) { /* SEO is best effort */ }

    // the embed asks for the data when it is ready; also send it once now in case it was faster
    embed.postMessage(payload);

    embed.onMessage(async (event) => {
        const msg = event.data;
        if (!msg || typeof msg !== 'object') return;
        switch (msg.type) {
            case 'ind-hello':
                embed.postMessage(payload);
                break;
            case 'ind-nav':
            case 'lp-nav': {
                const p = String(msg.path || '/');
                if (p.startsWith('/') && !p.startsWith('//')) wixLocationFrontend.to(p);
                break;
            }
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
                    preference: d.preference || 'schedule',
                    page: msg.page || 'industries',
                    utm: JSON.stringify(msg.utm || {}),
                    submittedAt: new Date()
                };
                try {
                    await wixData.insert(LEADS, item);
                    embed.postMessage({ type: 'lp-lead-ack', id: msg.id, ok: true });
                    track('lead_submit', { form: item.form, page: item.page });
                } catch (err) {
                    console.error('Lead insert failed', err);
                    embed.postMessage({ type: 'lp-lead-ack', id: msg.id, ok: false });
                }
                break;
            }
            case 'lp-event':
                track(msg.event, msg.detail);
                break;
            default:
                break;
        }
    });
});

function track(eventName, detail) {
    try {
        wixWindowFrontend.trackEvent('CustomEvent', { eventCategory: 'industries', eventAction: eventName, eventLabel: detail ? JSON.stringify(detail) : '' });
    } catch (e) { /* analytics must never block the page */ }
}
