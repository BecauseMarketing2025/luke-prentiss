/* =====================================================================
   FLEET CORE · backend/fleetCore.js
   Shared helpers used by both backend files:
   fleetReports.web.js (Report Builder, CRM, share links) and portal.web.js (customer portal).
   Not callable from the browser (no web methods here).
   ===================================================================== */
import wixData from 'wix-data';

const COLLECTION = 'FleetReports';
const ACCOUNTS = 'Accounts';
const ACTIVITY = 'AccountActivity';
const QUESTIONS = 'ReportQuestions';
const PORTAL = 'PortalUsers';
const OPTS = { suppressAuth: true };
const num = (/** @type {any} */ v) => { const n = +String(v == null ? '' : v).replace(/[^0-9.\-]/g, ''); return isFinite(n) ? n : 0; };
const iso = (/** @type {any} */ d) => (d instanceof Date ? d.toISOString() : d || null);
const clean = (/** @type {any} */ s) => String(s == null ? '' : s).trim().slice(0, 500);
/** @returns {string} */
const errMsg = (/** @type {any} */ e) => (e && e.message) || String(e);

const recOf = (/** @type {any} */ r) => { const t = String(r || '').toLowerCase(); return t.startsWith('rep') ? 'replace' : t.startsWith('mon') ? 'monitor' : t.startsWith('add') ? 'add' : 'keep'; };

const dayOf = (/** @type {any} */ v) => { if (!v) return null; const s = String(v instanceof Date ? v.toISOString() : v); const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? s + 'T12:00:00Z' : s); return isNaN(d.getTime()) ? null : d; };

const monthsDiff = (/** @type {Date} */ a, /** @type {Date} */ b) => (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()) + (b.getUTCDate() - a.getUTCDate()) / 30;

function metricsOf(/** @type {any} */ data, /** @type {any} */ fallbackDate){
  const asOf = dayOf(data && data.preparedDate) || dayOf(fallbackDate) || new Date();
  const rows = (data && Array.isArray(data.vehicles) ? data.vehicles : []).filter(Boolean);
  /** @type {Record<string, number>} */
  const m = { vehicles: 0, value: 0, owed: 0, equity: 0, keep: 0, monitor: 0, replace: 0, add: 0, negative: 0, warranty12: 0, service: 0, pipeline: 0, avgAge: 0, avgMiles: 0 };
  let ageSum = 0, milesSum = 0;
  rows.forEach((/** @type {any} */ r) => {
    const st = recOf(r.rec), val = num(r.value), acq = num(r.acqPrice);
    if (st === 'add') { m.add++; m.pipeline += acq || val || 50000; return; }
    const owe = r.finance === 'Owned' ? 0 : num(r.payoff), odo = num(r.odometer);
    const year = Math.round(num(r.year)) || asOf.getUTCFullYear();
    // powertrain coverage left: the earlier of the end date and the mileage limit at this vehicle's pace
    const wEnd = dayOf(r.warrantyEnd), wMiles = /unlim/i.test(String(r.warrantyMiles || '')) ? 0 : num(r.warrantyMiles);
    const byDate = wEnd ? monthsDiff(asOf, wEnd) : null, byMiles = wMiles ? Math.max(0, wMiles - odo) / Math.max(1000, num(r.annualMiles) || 20000) * 12 : null;
    const left = [byDate, byMiles].filter(x => x != null);
    const wM = left.length ? Math.max(0, Math.round(Math.min(...left))) : null;
    const wOut = (byDate != null && byDate <= 0) || (wMiles ? wMiles - odo <= 0 : false);
    m.vehicles++; m.value += val; m.owed += owe; m[st]++;
    if (val - owe < 0) m.negative++;
    if (wOut || (wM != null && wM <= 12)) m.warranty12++;
    if (wOut || odo >= 100000) m.service++;
    if (st === 'replace') m.pipeline += Math.max(acq ? acq * 1.08 : 0, val * 1.6, 45000);
    ageSum += Math.max(0, asOf.getUTCFullYear() - year); milesSum += num(r.annualMiles) || 20000;
  });
  m.equity = m.value - m.owed;
  m.avgAge = m.vehicles ? Math.round(ageSum / m.vehicles * 10) / 10 : 0;
  m.avgMiles = m.vehicles ? Math.round(milesSum / m.vehicles) : 0;
  ['value', 'owed', 'equity', 'pipeline'].forEach(k => { m[k] = Math.round(m[k]); });
  return m;
}

/* ---------- Warranty terms (the Warranty tab of the Fleet CRM) ----------
   Seeded into the WarrantyTerms collection the first time the tab opens; after that Luke edits them there.
   Columns: make, models (comma-separated keywords; blank = whole brand), fuel ('' | gas | diesel | electric),
   minYear, maxYear, basic years, basic miles (null = unlimited), powertrain years, powertrain miles,
   if bought used: powertrain years and miles, category, notes, source, verification. */
const WARRANTY = 'WarrantyTerms';
const WARRANTY_KEYS = ["make", "models", "fuel", "minYear", "maxYear", "basicYears", "basicMiles", "ptYears", "ptMiles", "usedPtYears", "usedPtMiles", "category", "notes", "source", "verified"];
const DEFAULT_WARRANTY = [
  ["Acura", "", "", null, null, 4, 50000, 6, 70000, null, null, "Passenger", "", "https://www.acura.com/owners/warranty", "Reference; confirm exact model"],
  ["Alfa Romeo", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Confirm model and year", "https://www.alfaromeousa.com/owners", "Reference; confirm exact model"],
  ["Audi", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Powertrain included in new vehicle limited warranty", "https://www.audiusa.com/en/service/warranty/", "Reference; confirm exact model"],
  ["Bentley", "", "", null, null, 3, null, 3, null, null, null, "Passenger", "Unlimited-mileage warranty; confirm terms", "https://www.bentleymotors.com/", "Reference; confirm exact model"],
  ["BMW", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Powertrain included in new vehicle limited warranty", "https://www.bmwusa.com/", "Reference; confirm exact model"],
  ["Buick", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Confirm model-specific coverage", "https://www.buick.com/owners/warranty-protection", "Reference; confirm exact model"],
  ["Cadillac", "", "", null, null, 4, 50000, 6, 70000, null, null, "Passenger", "EVs and select models differ", "https://www.cadillac.com/ownership/warranty-protection", "Reference; confirm exact model"],
  ["Chevrolet", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Diesel, commercial and EV models may differ. Certain commercial and government fleet vehicles bought under a qualifying fleet account get 5 yr / 100,000 mi powertrain.", "https://www.chevrolet.com/owners/warranty", "Reference; confirm exact model"],
  ["Chrysler", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Verify MY and powertrain", "https://www.chrysler.com/owners.html", "Reference; confirm exact model"],
  ["Dodge", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Verify MY and powertrain", "https://www.dodge.com/owners.html", "Reference; confirm exact model"],
  ["Fiat", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Confirm 500e-specific terms", "https://www.fiatusa.com/", "Reference; confirm exact model"],
  ["Ford", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Diesel and EV coverage differs. Commercial customers with a Fleet Identification Number (FIN) get 5 yr / 100,000 mi powertrain on eligible vehicles.", "https://www.ford.com/support/category/warranty/", "Reference; confirm exact model"],
  ["Genesis", "", "", null, null, 5, 60000, 10, 100000, 5, 60000, "Passenger", "10/100 powertrain generally original owner", "https://www.genesis.com/us/en/ownership", "Reference; confirm exact model"],
  ["GMC", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Heavy-duty diesel and EV may differ. Certain commercial and government fleet vehicles bought under a qualifying fleet account get 5 yr / 100,000 mi powertrain.", "https://www.gmc.com/owners/warranty-protection", "Reference; confirm exact model"],
  ["Honda", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "", "https://owners.honda.com/vehicle-information/warranty", "Reference; confirm exact model"],
  ["Hyundai", "", "", null, null, 5, 60000, 10, 100000, 5, 60000, "Passenger", "Original owner 10/100; subsequent owners generally 5/60", "https://www.hyundaiusa.com/us/en/assurance/america-best-warranty", "Reference; confirm exact model"],
  ["INEOS", "", "", null, null, 5, 60000, 5, 60000, null, null, "Passenger", "Confirm Grenadier and Quartermaster US terms", "https://ineosgrenadier.com/en/us/", "Reference; confirm exact model"],
  ["Infiniti", "", "", null, null, 4, 60000, 6, 70000, null, null, "Passenger", "Some models have revised coverage; verify MY", "https://www.infinitiusa.com/owners.html", "Reference; confirm exact model"],
  ["Jaguar", "", "", null, null, 5, 60000, 5, 60000, null, null, "Passenger", "Confirm model-specific coverage", "https://www.jaguarusa.com/ownership/warranty.html", "Reference; confirm exact model"],
  ["Jeep", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Verify 2026/2027 model and powertrain", "https://www.jeep.com/owners.html", "Reference; confirm exact model"],
  ["Kia", "", "", null, null, 5, 60000, 10, 100000, 5, 60000, "Passenger", "10/100 powertrain generally original owner/CPO conditions", "https://www.kia.com/us/en/warranty", "Reference; confirm exact model"],
  ["Land Rover", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Powertrain within basic coverage", "https://www.landroverusa.com/ownership/warranty.html", "Reference; confirm exact model"],
  ["Lexus", "", "", null, null, 4, 50000, 6, 70000, null, null, "Passenger", "Hybrid battery has separate coverage", "https://www.lexus.com/warranty", "Reference; confirm exact model"],
  ["Lincoln", "", "", null, null, 4, 50000, 6, 70000, null, null, "Passenger", "", "https://www.lincoln.com/support/category/warranty/", "Reference; confirm exact model"],
  ["Lucid", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Battery/drive unit separate; verify MY", "https://lucidmotors.com/", "Reference; confirm exact model"],
  ["Maserati", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Confirm model/year", "https://www.maserati.com/us/en/ownership", "Reference; confirm exact model"],
  ["Mazda", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "", "https://www.mazdausa.com/owners/warranty", "Reference; confirm exact model"],
  ["Mercedes-Benz", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Powertrain within new vehicle warranty", "https://www.mbusa.com/en/owners/warranty", "Reference; confirm exact model"],
  ["MINI", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Powertrain within new vehicle warranty", "https://www.miniusa.com/", "Reference; confirm exact model"],
  ["Mitsubishi", "", "", null, null, 5, 60000, 10, 100000, 5, 60000, "Passenger", "10/100 powertrain generally original owner", "https://www.mitsubishicars.com/owners/warranty", "Reference; confirm exact model"],
  ["Nissan", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "", "https://www.nissanusa.com/owners/ownership/warranty.html", "Reference; confirm exact model"],
  ["Polestar", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Battery separate; verify model", "https://www.polestar.com/us/owning-a-polestar/", "Reference; confirm exact model"],
  ["Porsche", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Powertrain included; EV battery separate", "https://www.porsche.com/usa/accessoriesandservice/porscheservice/", "Reference; confirm exact model"],
  ["Ram", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Standard gas powertrain. 2026 models get 10 yr / 100,000 mi for the original owner (see the 2026 rows).", "https://www.ramtrucks.com/", "Brand reference; confirm exact model"],
  ["Ram", "", "diesel", null, null, 3, 36000, 5, 100000, null, null, "Passenger", "Cummins diesel powertrain (transferable).", "https://www.ramtrucks.com/", "Brand reference; confirm exact model"],
  ["Ram", "", "", 2026, null, 3, 36000, 10, 100000, 5, 60000, "Passenger", "2026 trucks and ProMaster vans (not EVs): 10 yr / 100,000 mi limited powertrain for the original owner; second owners get 5 yr / 60,000 mi. Reported to exclude fleet purchases; confirm before quoting.", "https://www.ramtrucks.com/", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Ram", "", "diesel", 2026, null, 3, 36000, 10, 100000, 5, 100000, "Passenger", "2026 Cummins diesel: 10 yr / 100,000 mi for the original owner; second owners get 5 yr / 100,000 mi. Reported to exclude fleet purchases; confirm before quoting.", "https://www.ramtrucks.com/", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Rivian", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Coverage varies significantly by model and battery", "https://rivian.com/support", "Reference; confirm exact model"],
  ["Rolls-Royce", "", "", null, null, 4, null, 4, null, null, null, "Passenger", "Unlimited mileage; confirm current terms", "https://www.rolls-roycemotorcars.com/", "Reference; confirm exact model"],
  ["Subaru", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "EV model differences", "https://www.subaru.com/owners.html", "Reference; confirm exact model"],
  ["Tesla", "", "", null, null, 4, 50000, null, null, null, null, "Passenger", "EV battery and drive unit 8 years/100k–150k by model", "https://www.tesla.com/support/vehicle-warranty", "Reference; confirm exact model"],
  ["Toyota", "", "", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Hybrid battery separately 10/150k for eligible models", "https://www.toyota.com/owners/warranty-owners-manuals/", "Reference; confirm exact model"],
  ["Volkswagen", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Powertrain within new vehicle warranty", "https://www.vw.com/en/owners-and-services/about-my-vehicle/warranties.html", "Reference; confirm exact model"],
  ["Volvo", "", "", null, null, 4, 50000, 4, 50000, null, null, "Passenger", "Powertrain within new vehicle warranty", "https://www.volvocars.com/us/l/own/", "Reference; confirm exact model"],
  ["VinFast", "", "", null, null, 10, 125000, 10, 125000, null, null, "Passenger", "EV model-specific terms; verify", "https://vinfastauto.us/", "Reference; confirm exact model"],
  ["Ferrari", "", "", null, null, 3, null, 3, null, null, null, "Passenger", "Unlimited mileage; verify model", "https://www.ferrari.com/", "Reference; confirm exact model"],
  ["Lamborghini", "", "", null, null, 3, null, 3, null, null, null, "Passenger", "Unlimited mileage; verify model", "https://www.lamborghini.com/", "Reference; confirm exact model"],
  ["Aston Martin", "", "", null, null, 3, null, 3, null, null, null, "Passenger", "Unlimited mileage; verify model", "https://www.astonmartin.com/", "Reference; confirm exact model"],
  ["Ford", "", "diesel", null, null, 3, 36000, 5, 100000, null, null, "Commercial", "Power Stroke diesel engine coverage (Super Duty).", "https://www.ford.com/support/how-tos/search/emissions-warranty-details", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Ford", "F-650, F-750, F650, F750", "", null, null, 2, null, 5, 100000, null, null, "Commercial", "F-650/F-750 with gas engine: 2 yr unlimited-mile basic; powertrain also limited to 4,000 engine hours.", "https://www.fordpro.com/en-us/service/warranty/", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Ford", "F-650, F-750, F650, F750", "diesel", null, null, 2, null, 5, 250000, null, null, "Commercial", "F-650/F-750 with diesel engine: powertrain also limited to 10,000 engine hours.", "https://www.fordpro.com/en-us/service/warranty/", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Ford", "", "electric", null, null, 3, 36000, 5, 60000, null, null, "Passenger", "Electric (E-Transit, F-150 Lightning): hybrid/electric unique components 8 yr / 100,000 mi.", "https://www.ford.com/support/how-tos/warranty/warranties-and-coverage/what-is-the-ford-new-vehicle-limited-warranty/", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Chevrolet", "", "diesel", null, null, 3, 36000, 5, 100000, null, null, "Commercial", "Duramax diesel (3.0L and 6.6L): 5 yr / 100,000 mi powertrain.", "https://www.chevrolet.com/owners/warranty", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["GMC", "", "diesel", null, null, 3, 36000, 5, 100000, null, null, "Commercial", "Duramax diesel (3.0L and 6.6L): 5 yr / 100,000 mi powertrain.", "https://www.gmc.com/owners/warranty-protection", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Chevrolet", "4500HD, 5500HD, 6500HD", "", null, null, 3, 36000, 5, 100000, null, null, "Commercial", "Silverado 4500HD/5500HD/6500HD medium duty (Duramax). Service and warranty only at Chevrolet Medium Duty dealers.", "https://static.nhtsa.gov/odi/tsbs/2023/MC-10245351-0001.pdf", "Not confirmed; verify with the dealer before quoting"],
  ["Chevrolet", "Low Cab, LCF, 4500XD, 5500XD, 6500XD, 7500XD", "diesel", null, null, 3, null, 3, null, null, null, "Commercial", "Low Cab Forward (built by Isuzu), diesel: follows Isuzu terms, 3 yr unlimited miles.", "https://static.nhtsa.gov/odi/tsbs/2023/MC-10245351-0001.pdf", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Chevrolet", "Low Cab, LCF, 3500 LCF, 4500 LCF", "gas", null, null, 3, 36000, 5, 75000, null, null, "Commercial", "Low Cab Forward (built by Isuzu), gas: limited powertrain 5 yr / 75,000 mi.", "https://static.nhtsa.gov/odi/tsbs/2023/MC-10245351-0001.pdf", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Mercedes-Benz", "Sprinter", "", null, null, 3, 36000, 5, 100000, null, null, "Commercial", "Sprinter van (gas and diesel): basic 3 yr / 36,000 mi; powertrain 5 yr / 100,000 mi.", "https://mbvans.com/en/parts-services/maintenance-warranty", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Mercedes-Benz", "Metris", "", null, null, 3, 36000, 5, 60000, null, null, "Commercial", "Metris van.", "https://mbvans.com/en/parts-services/maintenance-warranty", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Isuzu", "", "", null, null, 3, null, 3, null, null, null, "Commercial", "N-Series diesel (NPR, NPR-HD, NPR-XD, NQR, NRR): basic, engine, transmission and drivetrain 3 yr unlimited miles; frame rails 5 yr. Gas trucks differ (see gas row).", "https://isuzucv.com/service/warranty", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Isuzu", "", "gas", null, null, 3, 36000, 5, 75000, null, null, "Commercial", "N-Series gas: basic 3 yr / 36,000 mi; engine, transmission and drivetrain 5 yr / 75,000 mi.", "https://isuzucv.com/service/warranty", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Isuzu", "FTR, FVR, F-Series", "", null, null, 3, null, 3, null, null, null, "Commercial", "F-Series (FTR/FVR) with Cummins engine and Allison transmission: 3 yr unlimited miles.", "https://isuzucv.com/service/warranty", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Isuzu", "", "electric", null, null, 3, null, 3, 50000, null, null, "Commercial", "N-Series EV: EV powertrain 3 yr / 50,000 mi (8 yr / 130,000 mi and 5 yr basic with Isuzu360 registration). Battery coverage varies by pack size.", "https://isuzucv.com/service/warranty", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Hino", "", "", null, null, 2, null, 3, null, null, null, "Commercial", "L Series (L6/L7, Cummins B6.7): base vehicle 2 yr unlimited miles; engine and aftertreatment 3 yr unlimited miles; Allison transmission 5 yr unlimited.", "https://hino.com/warranty.html", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Hino", "XL7, XL8, XL", "", null, null, 2, null, 2, 250000, null, null, "Commercial", "XL Series (Cummins L9): engine 2 yr / 250,000 mi.", "https://hino.com/warranty.html", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Mitsubishi Fuso", "", "", null, null, 3, null, 5, 175000, null, null, "Commercial", "FE/FG Canter: 3 yr unlimited-mile basic; powertrain 5 yr / 175,000 mi; rust-through 4 yr.", "https://www.mitfuso.com/en-us/services/warranty", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["International", "", "", null, null, 2, null, 3, null, null, null, "Commercial", "MV Series: base vehicle 2 yr unlimited; drivetrain 3 yr unlimited; Cummins B6.7 engine 3 yr unlimited; frame rails 7 yr.", "https://www.international.com/services/warranties", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["International", "CV", "", null, null, 3, 36000, 5, 100000, null, null, "Commercial", "CV Series (6.6L): basic 3 yr / 36,000 mi; engine 5 yr / 100,000 mi.", "https://www.international.com/services/warranties", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["International", "LT, RH, HX", "", null, null, 1, 100000, 2, null, null, null, "Commercial", "LT and RH Series (heavy duty): base 12 mo / 100,000 mi; S13 engine 2 yr unlimited.", "https://www.international.com/services/warranties", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["International", "HV", "", null, null, 1, null, 3, null, null, null, "Commercial", "HV medium duty (Cummins B6.7): base 12 mo unlimited; engine 3 yr unlimited.", "https://www.international.com/services/warranties", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Freightliner", "", "", null, null, 1, null, 3, null, null, null, "Commercial", "Business Class M2: base vehicle coverage varies by spec and vocation; the Cummins B6.7 engine base warranty is 3 yr unlimited miles (L9 and Detroit engines differ).", "https://freightliner.com/warranty-and-extended-coverage/warranty", "Not confirmed; verify with the dealer before quoting"],
  ["Freightliner", "Sprinter", "", null, null, 3, 36000, 5, 100000, null, null, "Commercial", "Freightliner Sprinter: same terms as Mercedes-Benz Sprinter.", "https://mbvans.com/en/parts-services/maintenance-warranty", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Freightliner", "eM2", "electric", null, null, 3, 150000, 5, 150000, null, null, "Commercial", "eM2 battery-electric: base 3 yr / 150,000 mi; powertrain 5 yr / 150,000 mi.", "https://californiahvip.org/wp-content/uploads/2021/02/AL-MY25-eM2-Spec-Sheet-250318.pdf", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Kenworth", "", "", null, null, 1, 100000, 3, null, null, null, "Commercial", "Medium duty (T170-T470, K270/K370): basic 1 yr / 100,000 mi; PACCAR PX-7 / Cummins B6.7 engine 3 yr unlimited (PX-9 / L9: 2 yr / 250,000 mi).", "https://www.kenworth.com/", "Not confirmed; verify with the dealer before quoting"],
  ["Kenworth", "T680, T880, W900, W990, T800", "", null, null, 1, 100000, 2, 250000, null, null, "Commercial", "Heavy duty (T680, T880, W900, W990, T800): engine 2 yr / 250,000 mi.", "https://www.kenworth.com/", "Not confirmed; verify with the dealer before quoting"],
  ["Peterbilt", "", "", null, null, 1, 100000, 3, null, null, null, "Commercial", "Medium duty (520, 535, 536, 537, 548): basic 1 yr / 100,000 mi; PX-7 engine 3 yr unlimited (PX-9: 2 yr / 250,000 mi).", "https://www.peterbilt.com/", "Researched Nov 2026; confirm with the dealer warranty sheet"],
  ["Peterbilt", "579, 567, 589, 389", "", null, null, 1, 100000, 2, 250000, null, null, "Commercial", "Heavy duty (579, 567, 589, 389): powertrain 2 yr / 250,000 mi.", "https://www.peterbilt.com/", "Researched Nov 2026; confirm with the dealer warranty sheet"]
].map((/** @type {any[]} */ a, /** @type {number} */ i) => { const o = /** @type {Record<string, any>} */ ({ order: i }); WARRANTY_KEYS.forEach((k, j) => { o[k] = a[j] == null ? (/Years|Miles|Year$/.test(k) ? null : '') : a[j]; }); return o; });
/* Clean one row typed by Luke (or imported from a spreadsheet). */
function warrantyRow(/** @type {any} */ t){
  const n = (/** @type {any} */ v) => { if (v == null || v === '' || /unlim/i.test(String(v))) return null; const x = num(v); return x > 0 ? x : null; };
  const fuel = String(t && t.fuel || '').toLowerCase();
  return {
    make: clean(t && t.make).slice(0, 60), models: clean(t && t.models).slice(0, 200),
    fuel: /dies/.test(fuel) ? 'diesel' : /elec/.test(fuel) ? 'electric' : /gas|petrol/.test(fuel) ? 'gas' : '',
    minYear: n(t && t.minYear), maxYear: n(t && t.maxYear),
    basicYears: n(t && t.basicYears), basicMiles: n(t && t.basicMiles), ptYears: n(t && t.ptYears), ptMiles: n(t && t.ptMiles),
    usedPtYears: n(t && t.usedPtYears), usedPtMiles: n(t && t.usedPtMiles),
    category: /comm/i.test(String(t && t.category || '')) ? 'Commercial' : 'Passenger',
    notes: String(t && t.notes || '').trim().slice(0, 800), source: clean(t && t.source).slice(0, 400), verified: clean(t && t.verified).slice(0, 120),
    order: num(t && t.order)
  };
}

const vehName = (/** @type {any} */ r) => [r.year, r.make, r.model, r.trim].filter(Boolean).join(' ');

async function historyFor(/** @type {any} */ accountId, /** @type {any} */ preparedDate, /** @type {any} */ excludeId){
  if (!accountId) return { prior: [], prevVehicles: [] };
  const upTo = dayOf(preparedDate) || new Date();
  const day = (/** @type {any} */ d) => (dayOf(d) || new Date(0)).toISOString().slice(0, 10);
  const items = (await allItems(COLLECTION, q => q.eq('accountId', String(accountId))))
    .filter(it => it._id !== excludeId && it.status === 'published' && day(it.preparedDate) < day(upTo));
  // one report per day: the most recently edited
  /** @type {Record<string, any>} */ const byDay = {};
  items.forEach(it => { const k = day(it.preparedDate); if (!byDay[k] || new Date(it._updatedDate) > new Date(byDay[k]._updatedDate)) byDay[k] = it; });
  const list = Object.keys(byDay).sort().map(k => byDay[k]).slice(-11);
  const prev = list[list.length - 1];
  return {
    prior: list.map(it => ({ date: day(it.preparedDate), m: metricsOf(it.data || {}, it.preparedDate) })),
    prevVehicles: prev ? ((prev.data && prev.data.vehicles) || []).filter(Boolean).map((/** @type {any} */ r) => ({ vin: String(r.vin || '').toUpperCase(), name: vehName(r), rec: recOf(r.rec) })) : []
  };
}

/** @returns {Promise<any[]>} */
async function allItems(/** @type {string} */ coll, /** @type {(q: any) => any} */ shape = q => q){
  /** @type {any[]} */ const out = [];
  let res = await shape(wixData.query(coll)).limit(1000).find(OPTS);
  out.push(...res.items);
  while (res.hasNext()) { res = await res.next(); out.push(...res.items); }
  return out;
}

/* Never blocks the main action: the CRM collections may not exist yet. */
async function logActivity(/** @type {any} */ accountId, /** @type {string} */ type, /** @type {string} */ text, /** @type {any} */ extra){
  if (!accountId) return;
  try {
    const a = await wixData.get(ACCOUNTS, String(accountId), OPTS);
    await wixData.insert(ACTIVITY, Object.assign({ accountId: String(accountId), company: (a && a.company) || '', type, text: String(text || '').slice(0, 3000), date: new Date() }, extra || {}), OPTS);
  } catch (e) { /* CRM not set up yet */ }
}

const MAX_QUESTIONS_PER_DAY = 20;     // per report

const TOPICS = ['vehicle', 'section', 'general', 'call'];

const txt = (/** @type {any} */ s, /** @type {number} */ n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);

/** @returns {Promise<any>} */
async function insertQuestion(/** @type {any} */ it, /** @type {any} */ q, /** @type {string} */ via){
  q = q && typeof q === 'object' ? q : {};
  const topic = TOPICS.includes(q.topic) ? q.topic : 'general';
  const name = txt(q.name, 120), email = txt(q.email, 200).toLowerCase(), phone = txt(q.phone, 40), message = txt(q.message, 3000);
  if (!name) return { ok: false, error: 'missing_name' };
  if (!email && !phone) return { ok: false, error: 'missing_contact' };
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'bad_email' };
  if (topic !== 'call' && !message) return { ok: false, error: 'missing_message' };

  let recent = 0;
  try { recent = await wixData.query(QUESTIONS).eq('reportId', it._id).gt('_createdDate', new Date(Date.now() - 86400000)).count(OPTS); }
  catch (e) { return { ok: false, error: 'not_set_up' }; }
  if (recent >= MAX_QUESTIONS_PER_DAY) return { ok: false, error: 'rate_limited' };

  const context = (Array.isArray(q.context) ? q.context : []).slice(0, 14)
    .map((/** @type {any} */ c) => ({ label: txt(c && c.label, 60), value: txt(c && c.value, 300) })).filter((/** @type {any} */ c) => c.label);
  const item = {
    reportId: it._id, company: it.company || '', reportTitle: it.title || '', status: 'new', topic,
    subject: txt(q.subject, 200) || 'Question about the fleet report', questionType: txt(q.questionType, 120),
    vehicleName: txt(q.vehicleName, 120), vehicleVin: txt(q.vehicleVin, 17).toUpperCase(), section: txt(q.section, 80),
    name, email, phone, contactPref: txt(q.contactPref, 30) || 'Email', message, context, adminNote: '', source: via ? 'portal' : 'link', reply: '', repliedAt: null
  };
  await wixData.insert(QUESTIONS, item, OPTS);
  await logActivity(it.accountId, 'question', 'Customer question' + via + ' from ' + name + ': ' + item.subject, { reportId: it._id });
  return { ok: true };
}

/* ---------- mileage log (quarterly odometer updates) ---------- */
const MILEAGE = 'MileageLog';
const SCHEDULES = ['quarterly', 'monthly', 'off'];
/* Latest reading per vehicle for an account: { [vehicleKey]: { odometer, date, source, by } }. Missing collection → {}. */
async function latestMileage(/** @type {any} */ accountId){
  /** @type {Record<string, any>} */ const out = {};
  if (!accountId) return out;
  try {
    const items = await allItems(MILEAGE, q => q.eq('accountId', String(accountId)).descending('readingDate'));
    items.forEach(x => { if (!out[x.vehicleKey]) out[x.vehicleKey] = { odometer: x.odometer, date: iso(x.readingDate), source: x.source || '', by: x.enteredBy || '' }; });
  } catch (e) { /* not set up yet */ }
  return out;
}
/* Saves readings. entries: [{ key, vin, name, odometer }]; date: 'YYYY-MM-DD' (defaults to today).
   Rejects readings lower than the last logged reading for that vehicle. */
async function insertMileage(/** @type {any} */ account, /** @type {any} */ entries, /** @type {any} */ date, /** @type {string} */ source, /** @type {string} */ by){
  const list = (Array.isArray(entries) ? entries : []).slice(0, 300);
  const d = dayOf(date) || new Date();
  if (d.getTime() > Date.now() + 36 * 3600000) return { ok: false, error: 'The reading date can’t be in the future.' };
  if (d.getUTCFullYear() < 2000) return { ok: false, error: 'Check the reading date.' };
  const prior = await latestMileage(account._id);
  /** @type {any[]} */ const saved = []; /** @type {any[]} */ const rejected = [];
  for (const e of list) {
    const key = String(e && e.key || '').slice(0, 120), odo = Math.round(num(e && e.odometer));
    if (!key || !odo) continue;
    if (odo < 0 || odo > 3000000) { rejected.push({ key, reason: 'out of range' }); continue; }
    const p = prior[key];
    if (p && odo < num(p.odometer)) { rejected.push({ key, reason: 'lower than the last reading (' + num(p.odometer).toLocaleString('en-US') + ')' }); continue; }
    const item = await wixData.insert(MILEAGE, { accountId: account._id, company: account.company || '', vehicleKey: key, vin: String(e.vin || '').toUpperCase().slice(0, 17), vehicleName: String(e.name || '').slice(0, 120), odometer: odo, readingDate: d, source, enteredBy: String(by || '').slice(0, 120) }, OPTS);
    saved.push({ key, odometer: odo, date: iso(item.readingDate) });
  }
  if (saved.length) await logActivity(account._id, 'mileage', `${by || (source === 'portal' ? 'Customer' : 'Texas Pro Fleet')} updated mileage for ${saved.length} vehicle${saved.length > 1 ? 's' : ''}${source === 'portal' ? ' (portal)' : ''}`, {});
  return { ok: true, saved, rejected, latest: await latestMileage(account._id) };
}

/* ---------- odometer history per vehicle (published reports + mileage updates) ----------
   Vehicle keys match the report code's vehKeys(): VIN, or name + role for vehicles without one. */
const keySlug = (/** @type {any} */ s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function vehKeys(/** @type {any[]} */ rows){
  /** @type {Record<string, number>} */ const seen = {};
  return (rows || []).map(r => {
    const vin = String(r && r.vin || '').toUpperCase().trim();
    if (/^[A-HJ-NPR-Z0-9]{11,17}$/.test(vin)) return vin;
    const b = 'n:' + keySlug([r.year, r.make, r.model, r.trim, r.role].join(' '));
    seen[b] = (seen[b] || 0) + 1; return b + ':' + seen[b];
  });
}
/* { [vehicleKey]: [{ d: 'YYYY-MM-DD', o: odometer, s: 'report' | 'portal' | 'admin', by }] }, oldest first. */
async function odometerHistory(/** @type {string} */ accountId, /** @type {any[]} */ reportItems){
  /** @type {Record<string, any[]>} */ const out = {};
  const add = (/** @type {string} */ k, /** @type {any} */ p) => { (out[k] = out[k] || []).push(p); };
  (reportItems || []).filter(it => it.status === 'published').forEach(it => {
    const rows = (it.data && it.data.vehicles) || [], keys = vehKeys(rows), d = (dayOf(it.preparedDate || (it.data && it.data.preparedDate)) || new Date()).toISOString().slice(0, 10);
    rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => { const o = num(r.odometer); if (o > 0 && recOf(r.rec) !== 'add') add(keys[i], { d, o, s: 'report', by: '' }); });
  });
  try {
    (await allItems(MILEAGE, q => q.eq('accountId', String(accountId)))).forEach(x => add(x.vehicleKey, { d: (dayOf(x.readingDate) || new Date()).toISOString().slice(0, 10), o: num(x.odometer), s: x.source || 'admin', by: x.enteredBy || '' }));
  } catch (e) { /* MileageLog not set up yet */ }
  Object.keys(out).forEach(k => {
    const seen = new Set();
    out[k] = out[k].sort((a, b) => a.d.localeCompare(b.d) || a.o - b.o).filter(p => { const id = p.d + '|' + p.o; if (seen.has(id)) return false; seen.add(id); return true; });
  });
  return out;
}

export { WARRANTY, DEFAULT_WARRANTY, warrantyRow, COLLECTION, ACCOUNTS, ACTIVITY, QUESTIONS, PORTAL, MILEAGE, SCHEDULES, OPTS, num, iso, clean, errMsg, recOf, dayOf, metricsOf, historyFor, allItems, logActivity, insertQuestion, txt, latestMileage, insertMileage, vehKeys, odometerHistory };