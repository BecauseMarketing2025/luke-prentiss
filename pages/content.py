# Texas Pro Fleet · site pages content. Each page: path, file, SEO, hero, body sections (HTML), FAQs.
# Copy rules: "we" voice, company-forward; no invented statistics; estimates are never promises.

UNS = lambda pid, w=2000: f'https://images.unsplash.com/photo-{pid}?auto=format&fit=crop&q=75&w={w}'
WIX = lambda f: f'https://static.wixstatic.com/media/{f}'

PHONE_DISPLAY = '713.715.4653'
PHONE_HREF = 'tel:+17137154653'
EMAIL = 'luke.prentiss@dmautoleasing.com'

def faqs_html(faqs):
    return ''.join(f'<details{"" if i else " open"}><summary>{q}<i></i></summary><p>{a}</p></details>' for i, (q, a) in enumerate(faqs))

def related(keys):
    R = {
        'leasing': ('Commercial Leasing', '/commercial-leasing', 'Open- and closed-end leases built around your miles.'),
        'strategy': ('Fleet Strategy', '/fleet-strategy', 'Keep, monitor, replace or add, for every vehicle.'),
        'reports': ('Fleet Forecast & Reports', '/fleet-reports', 'A free snapshot of where your fleet stands.'),
        'business': ('Buying or Selling a Business', '/business-transitions', 'Get the fleet right before you sign.'),
        'industries': ('Industries We Serve', '/industries', '16 industries, each with its own vehicle needs.'),
        'about': ('About Texas Pro Fleet', '/about', 'Who we are and how we work.'),
        'contact': ('Schedule a Strategy Call', '/contact', 'A short call about your next vehicle decision.'),
    }
    cards = ''.join(f'<a class="lk rv" href="{R[k][1]}" data-nav><span class="lk__k">Explore</span><b>{R[k][0]}</b><span>{R[k][2]}</span><i aria-hidden="true"></i></a>' for k in keys)
    return f'<section class="sec sec--tight" aria-labelledby="more-h"><div class="wrap"><p class="k rv">Keep exploring</p><h2 class="h2 rv" id="more-h" style="margin-top:12px">More from Texas Pro Fleet</h2><div class="lks">{cards}</div></div></section>'

def cards(items, cls='diff'):
    return ''.join(f'<div class="{cls} rv" style="transition-delay:{i*70}ms"><b>{t}</b><p>{d}</p></div>' for i, (t, d) in enumerate(items))

PAGES = []

# ---------------------------------------------------------------- COMMERCIAL LEASING
LEASE_FAQ = [
 ('What is the difference between an open-end and a closed-end lease?', 'In a closed-end lease you return the vehicle at the end and settle only the agreed mileage and wear terms; the lessor carries the resale risk. In an open-end lease, common for commercial fleets, you share in the vehicle&rsquo;s value at the end, for better or worse, usually with more flexibility on mileage. We help you choose the one that fits how each vehicle is used.'),
 ('Can I lease if my vehicles drive high miles?', 'Yes. Commercial leases were built for high-mileage use. Your payment is matched to the depreciation those miles create, and the structure is set around the miles you actually drive.'),
 ('Should my business lease or buy?', 'It depends on how long you keep the vehicle, how many miles it runs and your cash flow. We compare both over your expected holding period and show you the numbers side by side.'),
 ('Can upfits, racks and bodies be part of the lease?', 'In many cases, yes. We plan the body and equipment with the vehicle so the full working vehicle is in your numbers. What can be included depends on the lender and the equipment.'),
 ('Do you work with businesses that only need one vehicle?', 'Yes. There are no minimums. One vehicle gets the same planning as an entire fleet.'),
 ('Can you find a specific make or model?', 'Yes. Tell us what the vehicle needs to do, or the exact truck you have in mind, and we&rsquo;ll source it at fleet pricing across every make.'),
]
PAGES.append(dict(
 key='leasing', path='/commercial-leasing', file='page-commercial-leasing.html', nav='Commercial Leasing',
 title='Commercial Vehicle Leasing in Texas | Texas Pro Fleet',
 desc='Commercial vehicle leasing for Texas businesses: open- and closed-end leases built around your miles, any make or model through nine company-owned dealerships, and lease vs. buy compared side by side.',
 h1='Commercial leasing, built around the miles you <em>actually drive</em>.', k='Commercial leasing',
 lede='Open- and closed-end leases for trucks, vans and executive vehicles, sourced through nine company-owned dealerships and a nationwide network of dealer partners. One vehicle or an entire fleet, structured around how your business really uses it.',
 img=UNS('1587813369290-091c9d432daf'), img_alt='A row of white work vans',
 chips=[('How it works', '#how'), ('Open vs. closed-end', '#types'), ('Lease or buy', '#compare'), ('Leasing myths', '#myths'), ('Questions', '#faq')],
 service='Commercial vehicle leasing',
 faqs=LEASE_FAQ,
 body=f'''
<section class="sec" id="how"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">How it works</p><h2 class="h2 rv">From the right vehicle to the <em>right exit</em>.</h2></div>
  <p class="lede rv">A commercial lease is a plan for the whole life of the vehicle, not just a monthly payment. We start with the work and end with the replacement.</p></header>
  <ol class="steps2">
    <li class="rv"><span>01</span><b>Spec the vehicle for the job</b><p>Payload, towing, cargo space, upfit and the miles it will run decide what to buy. We start there, not with what&rsquo;s on a lot.</p></li>
    <li class="rv"><span>02</span><b>Source it at fleet pricing</b><p>Nine company-owned dealerships and a nationwide dealer network. If we don&rsquo;t own it, we&rsquo;ll find it.</p></li>
    <li class="rv"><span>03</span><b>Structure the lease</b><p>Open- or closed-end, term and mileage set to your use, with the replacement date planned before you sign.</p></li>
    <li class="rv"><span>04</span><b>Watch it and plan the exit</b><p>We track mileage, warranty and equity, then time the replacement so positive equity rolls into the next vehicle.</p></li>
  </ol>
</div></section>

<section class="sec sec--sand" id="types"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">Lease types</p><h2 class="h2 rv">Open-end or closed-end: <em>which fits?</em></h2></div>
  <p class="lede rv">Both are tools. The right one depends on how many miles the vehicle runs, how hard it works and how long you plan to keep it.</p></header>
  <div class="cmp rv" role="table" aria-label="Open-end and closed-end leases compared">
    <div class="cmp__r cmp__h" role="row"><span role="columnheader"></span><span role="columnheader">Open-end lease</span><span role="columnheader">Closed-end lease</span></div>
    <div class="cmp__r" role="row"><span role="rowheader">Best for</span><span role="cell">Work trucks and vans with high or unpredictable miles</span><span role="cell">Vehicles with steady, predictable use</span></div>
    <div class="cmp__r" role="row"><span role="rowheader">Mileage</span><span role="cell">Usually more flexible</span><span role="cell">Agreed limits, settled at the end</span></div>
    <div class="cmp__r" role="row"><span role="rowheader">End value</span><span role="cell">You share in the vehicle&rsquo;s value, for better or worse</span><span role="cell">The lessor carries the resale risk</span></div>
    <div class="cmp__r" role="row"><span role="rowheader">Wear and tear</span><span role="cell">Built for commercial use</span><span role="cell">Agreed wear terms</span></div>
    <div class="cmp__r" role="row"><span role="rowheader">At the end</span><span role="cell">Sell, trade or keep, with equity working for you</span><span role="cell">Return it and settle the agreed terms</span></div>
  </div>
  <p class="note rv">General comparison. Terms vary by lender and vehicle; we walk through the actual numbers for yours.</p>
</div></section>

<section class="sec" id="compare"><div class="wrap split2">
  <div><p class="k rv">Lease or buy</p><h2 class="h2 rv">We put both <em>side by side</em>.</h2>
  <p class="lede rv" style="margin-top:16px">There&rsquo;s no single right answer. We compare leasing and buying over your expected holding period, with the same assumptions, so the decision is yours and it&rsquo;s clear.</p>
  <div class="actions rv" style="margin-top:26px"><a class="btn btn--gold" href="#talk">Compare for my vehicle <i class="btn__d"></i></a><a class="lnk" href="/fleet-reports" data-nav>See a sample report</a></div></div>
  <ul class="ticks rv">
    <li><b>Cash flow</b><span>What leaves the business each month, and what stays working in it.</span></li>
    <li><b>Holding period</b><span>How long you&rsquo;ll really keep the vehicle, and what it&rsquo;s worth then.</span></li>
    <li><b>Miles and wear</b><span>The depreciation your miles create, and who carries it.</span></li>
    <li><b>Equity and exit</b><span>When value and payoff cross, and the best window to replace.</span></li>
    <li><b>Total cost</b><span>Depreciation, financing, maintenance and warranty, not the payment alone.</span></li>
  </ul>
</div></section>

<section class="sec sup on-dark" id="source"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">Any make, any model</p><h2 class="h2 rv">If it&rsquo;s built, <em>we can source it</em>.</h2></div>
  <p class="lede rv">Nine company-owned dealerships and hundreds of dealer partners give us thousands of vehicles to choose from, pre-owned to new.</p></header>
  <div class="cats">
    <div class="cat rv"><b>Light-duty trucks</b><p>Half-ton to one-ton pickups, crew cabs and 4x4s for crews, towing and material.</p></div>
    <div class="cat rv"><b>Service vans</b><p>High-roof, mid-roof and compact cargo vans, ready for shelving and upfits.</p></div>
    <div class="cat rv"><b>Executive vehicles</b><p>SUVs and sedans for owners, sales teams and managers.</p></div>
    <div class="cat rv"><b>Specialty and upfit</b><p>Cab-and-chassis, box trucks, flatbeds, dump and service bodies planned with the vehicle.</p></div>
  </div>
  <p class="brands rv">Ford &middot; Chevrolet &middot; GMC &middot; Ram &middot; Toyota &middot; Nissan &middot; Mercedes-Benz &middot; Isuzu &middot; Hino &middot; Freightliner &middot; Mitsubishi Fuso &middot; International &middot; and more</p>
</div></section>

<section class="sec sec--sand" id="myths"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">Leasing myths</p><h2 class="h2 rv">What people get <em>wrong</em> about leasing.</h2></div>
  <p class="lede rv">Three things we hear from business owners all the time, and how a well-structured commercial lease actually works.</p></header>
  <div class="myths">
    <div class="myth rv"><span>Myth 01</span><b>&ldquo;I drive high miles, so leasing doesn&rsquo;t make sense.&rdquo;</b><p><em>Reality.</em> Leasing was originally created for high-mileage drivers. Your payment is matched to the depreciation those miles create, so you aren&rsquo;t buried in negative equity when it&rsquo;s time to trade.</p></div>
    <div class="myth rv"><span>Myth 02</span><b>&ldquo;I pay all that money and end up with no car and no equity.&rdquo;</b><p><em>Reality.</em> In a well-structured lease you pay for the depreciation, not the whole vehicle. Leasing keeps that cash working in your business instead of in a depreciating asset.</p></div>
    <div class="myth rv"><span>Myth 03</span><b>&ldquo;When I lease, I have to return it in mint condition.&rdquo;</b><p><em>Reality.</em> Commercial leases are built expecting wear well beyond what a personal vehicle sees. Work trucks are meant to work.</p></div>
  </div>
</div></section>

<section class="sec" id="faq"><div class="wrap faqw">
  <div><p class="k rv">Questions</p><h2 class="h2 rv">Commercial leasing, <em>answered</em>.</h2><p class="lede rv" style="margin-top:16px">Short answers here. Tax and accounting treatment is your CPA&rsquo;s call; we provide the details they ask for.</p></div>
  <div class="acc">{faqs_html(LEASE_FAQ)}</div>
</div></section>
''' + related(['strategy', 'reports', 'industries', 'business']),
 cta_h='Talk through your <em>next vehicle</em>.', cta_p='Tell us what the vehicle needs to do. We&rsquo;ll show you the right one, the right structure and the right timing.'))

# ---------------------------------------------------------------- FLEET STRATEGY
STRAT_FAQ = [
 ('What does fleet strategy actually include?', 'An evaluation of every vehicle (value, payoff, mileage, warranty and cost to run), a clear Keep, Monitor, Replace or Add call for each, a 36-month replacement and capital plan, and ongoing oversight between reports.'),
 ('How often do you review the fleet?', 'We track mileage, equity and warranty continuously from your quarterly mileage updates, and refresh your Fleet Evaluation &amp; Strategy Report as your fleet changes.'),
 ('Do I need a big fleet for this to be worth it?', 'No. One vehicle is planned the same way as a hundred. Smaller fleets often benefit most, because one badly timed replacement is a bigger share of the budget.'),
 ('How do I report mileage?', 'Through your My Fleet customer portal, about once a quarter. It takes a minute and keeps your values, equity and warranty tracking current.'),
 ('Do you replace our accountant or fleet manager?', 'No. We work alongside them. We provide the vehicle data, timing and options; your team and your CPA make the call.'),
]
PAGES.append(dict(
 key='strategy', path='/fleet-strategy', file='page-fleet-strategy.html', nav='Fleet Strategy',
 title='Fleet Strategy & Replacement Planning | Texas Pro Fleet',
 desc='Fleet strategy for Texas businesses: track every vehicle&rsquo;s physical and financial health, get a clear keep, monitor, replace or add call, and time replacements before repairs and lost equity cost you.',
 h1='Manage every vehicle like the <em>asset</em> it is.', k='Fleet strategy',
 lede='A vehicle wears out on the road and on the balance sheet. We watch both, give every vehicle a clear next step, and time replacements so equity works for you instead of against you.',
 img=WIX('d12b1c_42b01c71b45d4d118ce3c7332ee3573e~mv2.png'), img_alt='Fleet manager reviewing vehicle data',
 chips=[('Two kinds of health', '#health'), ('Keep, monitor, replace, add', '#calls'), ('Ongoing oversight', '#oversight'), ('Questions', '#faq')],
 service='Fleet strategy and replacement planning', faqs=STRAT_FAQ,
 body=f'''
<section class="sec" id="health"><div class="wrap split2">
  <div><p class="k rv">Two kinds of health</p><h2 class="h2 rv">Condition and <em>finances</em>, side by side.</h2>
  <p class="lede rv" style="margin-top:16px">Most fleets only watch one. A truck can run perfectly and still be losing you money, or look worn and still be your best asset. Together, the two tell you the right time to act.</p></div>
  <div class="health rv">
    <div><span>Physical condition</span><ul><li>Mileage and pace</li><li>Wear and repair history</li><li>Warranty coverage left</li></ul></div>
    <div><span>Financial health</span><ul><li>Market value</li><li>Payoff or lease obligation</li><li>Equity, today and ahead</li></ul></div>
  </div>
</div></section>

<section class="sec sec--sand" id="calls"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">One clear next step</p><h2 class="h2 rv">Keep, monitor, replace <em>or add</em>.</h2></div>
  <p class="lede rv">Every vehicle gets a call, with the reason behind it and a date to review it again.</p></header>
  <div class="calls">
    <div class="call call--keep rv"><i></i><b>Keep</b><p>Economical to operate, right for the job, no replacement trigger.</p></div>
    <div class="call call--monitor rv"><i></i><b>Monitor</b><p>Approaching a mileage, warranty, depreciation, equity or use threshold.</p></div>
    <div class="call call--replace rv"><i></i><b>Replace</b><p>The financial and operating comparison supports a defined replacement window.</p></div>
    <div class="call call--add rv"><i></i><b>Add</b><p>Growth calls for new vehicles, with timing and capital planned.</p></div>
  </div>
</div></section>

<section class="sec sup on-dark" id="oversight"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">Ongoing fleet oversight</p><h2 class="h2 rv">We help you know <em>when to replace</em> them.</h2></div>
  <p class="lede rv">Between reports, we keep watching, so the right time to act never sneaks up on you.</p></header>
  <div class="sups">
    <div class="sup__i rv"><i>&#10003;</i><div><b>Proactive monitoring</b><p>Mileage, depreciation and equity watched continuously to spot replacement opportunities early.</p></div></div>
    <div class="sup__i rv"><i>&#10003;</i><div><b>Fleet cost analysis</b><p>Depreciation, financing and maintenance exposure, for the true cost of running each vehicle.</p></div></div>
    <div class="sup__i rv"><i>&#10003;</i><div><b>Replacement timing</b><p>Know when trading makes financial sense, before repair costs or negative equity limit your options.</p></div></div>
    <div class="sup__i rv"><i>&#10003;</i><div><b>Equity management</b><p>Vehicle values tracked against what&rsquo;s still owed, to find favorable trade windows.</p></div></div>
    <div class="sup__i rv"><i>&#10003;</i><div><b>Lower maintenance exposure</b><p>Replacement cycles planned around mileage, warranty coverage and expected repairs.</p></div></div>
    <div class="sup__i rv"><i>&#10003;</i><div><b>Cash flow &amp; capital</b><p>Acquisitions structured to protect working capital and keep monthly costs predictable.</p></div></div>
  </div>
</div></section>

<section class="sec" id="portal"><div class="wrap split2">
  <div><p class="k rv">Your fleet, online</p><h2 class="h2 rv">My Fleet keeps it <em>current</em>.</h2>
  <p class="lede rv" style="margin-top:16px">Customers get a private My Fleet portal with their reports, fleet history and quarterly mileage updates. Fresh odometer readings keep every value, equity estimate and warranty date accurate between reports.</p>
  <div class="actions rv" style="margin-top:26px"><a class="btn" href="/my-fleet" data-nav>Customer log in <i class="btn__d"></i></a><a class="lnk" href="/fleet-reports" data-nav>What&rsquo;s in a report</a></div></div>
  <ul class="ticks rv">
    <li><b>Reports in one place</b><span>Every Fleet Evaluation &amp; Strategy Report, newest first.</span></li>
    <li><b>Quarterly mileage</b><span>Update every vehicle in about a minute.</span></li>
    <li><b>Fleet over time</b><span>Value, payoff, equity and size, report to report.</span></li>
    <li><b>Questions, answered</b><span>Ask about any vehicle or section and get a reply.</span></li>
  </ul>
</div></section>

<section class="sec sec--sand" id="scale"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">One vehicle or an entire fleet</p><h2 class="h2 rv">Planned the same way <em>at any size</em>.</h2></div>
  <p class="lede rv">No minimums. A single executive vehicle gets the same care as a hundred work trucks.</p></header>
  <div class="diffs">{cards([('One vehicle', 'An owner&rsquo;s truck or executive vehicle, planned like a fleet, with the replacement decided before you sign.'), ('A few work trucks', 'Staggered replacements so you never face every truck aging out in the same year.'), ('A growing fleet', 'New crews and routes get planned vehicles, with timing and capital mapped ahead.'), ('A large fleet', 'Standardized models, predictable cycles and a 36-month plan the whole team can see.')])}</div>
</div></section>

<section class="sec" id="faq"><div class="wrap faqw">
  <div><p class="k rv">Questions</p><h2 class="h2 rv">Fleet strategy, <em>answered</em>.</h2></div>
  <div class="acc">{faqs_html(STRAT_FAQ)}</div>
</div></section>
''' + related(['reports', 'leasing', 'industries', 'about']),
 cta_h='See where your fleet <em>stands</em>.', cta_p='Start with a short call. We&rsquo;ll look at the vehicles you run today and what each one needs next.'))

# ---------------------------------------------------------------- FLEET REPORTS
REP_FAQ = [
 ('Is the Fleet Forecast really free?', 'Yes. The complimentary Fleet Forecast is a 2&ndash;3 page snapshot of your fleet with no obligation. We walk you through it by phone.'),
 ('What do I need to request one?', 'Start with one vehicle: the year, make and model, current mileage, miles per year and an estimated payoff. Estimates are fine. Have the VIN handy if you can.'),
 ('How is the full report different?', 'The full Fleet Evaluation &amp; Strategy Report covers every vehicle in depth: equity, 12, 24 and 36-month forecasts, replacement priorities, cost per mile, warranty exposure, a 36-month calendar and an action plan.'),
 ('Are the values guaranteed?', 'No. Values and forecasts are estimates based on the information provided and current market evidence. They guide decisions; they are not promises of future value. Confirm tax and accounting questions with your CPA.'),
 ('Who sees my report?', 'Your report is shared with you through a private link with a PIN, or in your My Fleet portal. It isn&rsquo;t public.'),
]
PAGES.append(dict(
 key='reports', path='/fleet-reports', file='page-fleet-reports.html', nav='Reports',
 title='Free Fleet Forecast & Fleet Strategy Report | Texas Pro Fleet',
 desc='Request a complimentary Fleet Forecast: estimated equity, mileage and warranty exposure and three next steps for your vehicles. Explore a full interactive sample Fleet Evaluation & Strategy Report.',
 h1='Know where your fleet stands <em>before your next move</em>.', k='Fleet Forecast &amp; reports',
 lede='Start with a complimentary Fleet Forecast: a 2&ndash;3 page snapshot of estimated equity, mileage and warranty exposure, and three prioritized next steps. When you&rsquo;re ready, the full Fleet Evaluation &amp; Strategy Report covers every vehicle in depth.',
 img=WIX('d12b1c_f08267691f9f4b85ac2652634e9881b5~mv2.png'), img_alt='Fleet Evaluation and Strategy Report on a tablet',
 chips=[('Free Fleet Forecast', '#forecast'), ('The full report', '#report'), ('Sample report', '#sample'), ('Questions', '#faq')],
 hero_cta=('Request my Fleet Forecast', '#forecast'),
 service='Fleet evaluation and strategy reports', faqs=REP_FAQ, sample=True, forecast=True,
 body=f'''
<!--FORECAST-->
<section class="sec" id="report"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">Two ways to start</p><h2 class="h2 rv">A quick forecast or the <em>full picture</em>.</h2></div>
  <p class="lede rv">Most businesses start with the free Fleet Forecast. The full report follows when you want every vehicle planned.</p></header>
  <div class="tiers">
    <div class="tier rv"><span class="tier__k">Complimentary</span><b>Fleet Forecast</b><p>A 2&ndash;3 page financial snapshot, walked through with you by phone.</p><ul><li>Estimated equity</li><li>Mileage and warranty exposure</li><li>Early replacement opportunities</li><li>Three prioritized next steps</li></ul><a class="btn btn--gold" href="#forecast">Request my forecast <i class="btn__d"></i></a></div>
    <div class="tier tier--dark rv"><span class="tier__k">In depth</span><b>Fleet Evaluation &amp; Strategy Report</b><p>Every vehicle, every number, and a plan for the next 36 months.</p><ul><li>Fleet health summary</li><li>Vehicle-by-vehicle equity</li><li>12, 24 &amp; 36-month equity forecast</li><li>Keep, Monitor, Replace, Add priorities</li><li>True cost per mile</li><li>Capital allocation and warranty exposure</li><li>36-month replacement calendar</li><li>Financial opportunities and an action plan</li></ul><a class="btn btn--light" href="#sample" data-report>Explore the sample report <i class="btn__d"></i></a></div>
  </div>
</div></section>

<section class="sec sup on-dark" id="sample"><div class="wrap split2">
  <div><p class="k rv">Interactive sample</p><h2 class="h2 rv">See exactly <em>what you&rsquo;ll get</em>.</h2>
  <p class="lede rv" style="margin-top:16px">Explore a full sample report for a fictional 12-vehicle roofing company. Every chart is live: sort the fleet, run the forecast scenarios and compare keeping a truck against replacing it.</p>
  <div class="actions rv" style="margin-top:26px"><a class="btn btn--gold" href="#sample" data-report>Open the sample report <i class="btn__d"></i></a></div></div>
  <button class="pvcard rv" type="button" data-report aria-label="Open the interactive sample report">
    <span class="pvcard__top"><b>Lone Star Roofing Co. &middot; Fleet report</b><em>Sample</em></span>
    <span class="pvcard__k"><span><small>Vehicles</small><b>12</b></span><span><small>Fleet value</small><b>$720K</b></span><span><small>Balances</small><b>$605K</b></span><span><small>Net equity</small><b class="up">+$115K</b></span></span>
    <span class="pvcard__mix"><i style="flex:7" class="pv-k"></i><i style="flex:3" class="pv-m"></i><i style="flex:2" class="pv-r"></i><i style="flex:2" class="pv-a"></i></span>
    <span class="pvcard__leg"><span>Keep 7</span><span>Monitor 3</span><span>Replace 2</span><span>Add 2</span></span>
    <span class="pvcard__go">Open the interactive report &rarr;</span>
  </button>
</div></section>

<section class="sec" id="faq"><div class="wrap faqw">
  <div><p class="k rv">Questions</p><h2 class="h2 rv">Reports, <em>answered</em>.</h2></div>
  <div class="acc">{faqs_html(REP_FAQ)}</div>
</div></section>
''' + related(['strategy', 'leasing', 'industries', 'contact']),
 cta_h='Rather talk it <em>through</em>?', cta_p='Schedule a short call and we&rsquo;ll walk through your vehicles together.'))

# ---------------------------------------------------------------- ABOUT
ABOUT_FAQ = [
 ('Where do you work?', 'We serve businesses across Texas, and we source vehicles through our dealerships and a nationwide dealer network.'),
 ('Do you only lease, or do you also help with purchases?', 'Both. We compare leasing and buying for your situation, and help with sourcing, financing structure and replacement planning either way.'),
 ('Is there a minimum fleet size?', 'No. We work with one vehicle or an entire fleet.'),
]
PAGES.append(dict(
 key='about', path='/about', file='page-about.html', nav='About Us',
 title='About Texas Pro Fleet | Fleet Leasing & Strategy for Texas Businesses',
 desc='Texas Pro Fleet helps Texas businesses acquire, manage and replace vehicles with fleet pricing, commercial leasing and ongoing fleet strategy, backed by nine company-owned dealerships and 50+ years of experience.',
 h1='Fleet strategy from people who know <em>vehicles and finance</em>.', k='About Texas Pro Fleet',
 lede='We help growing Texas businesses acquire smarter, manage better and replace strategically. That means the right vehicle for the work, a structure that protects cash flow, and a plan for when each vehicle should go.',
 img=UNS('1746311528667-1038fe0c8c46'), img_alt='Houston skyline',
 chips=[('What we believe', '#believe'), ('What we do', '#do'), ('By the numbers', '#numbers')],
 service=None, faqs=ABOUT_FAQ,
 body=f'''
<section class="sec" id="numbers"><div class="wrap">
  <div class="stats">
    <div class="stat rv"><b>9</b><span>Company-owned dealerships and hundreds of dealers in our fleet network</span></div>
    <div class="stat rv"><b>1,000s</b><span>Of vehicles and countless options, from pre-owned to new</span></div>
    <div class="stat rv"><b>50+</b><span>Years of supporting businesses and business owners with the right financial tools</span></div>
    <div class="stat rv"><b>#1</b><span>Backed by the industry&rsquo;s leading leasing company</span></div>
  </div>
</div></section>

<section class="sec sec--sand" id="believe"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">What we believe</p><h2 class="h2 rv">Advice first. <em>Vehicles second.</em></h2></div>
  <p class="lede rv">A vehicle is one of the biggest costs a field business carries. It deserves the same planning as any other asset.</p></header>
  <div class="diffs">{cards([('Show the numbers', 'We put options side by side, lease and buy, keep and replace, with the same assumptions, so the decision is clear and it&rsquo;s yours.'), ('Plan the exit first', 'Every vehicle gets a replacement window before you sign, so equity works for you instead of against you.'), ('No minimums', 'One vehicle or an entire fleet, planned with the same care.'), ('Work with your team', 'We work alongside your CPA, fleet manager and advisors. They confirm the accounting and tax treatment.')])}</div>
</div></section>

<section class="sec sup on-dark" id="do"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">What we do</p><h2 class="h2 rv">Acquire smarter. Manage better. <em>Replace strategically.</em></h2></div></header>
  <div class="sups">
    <a class="sup__i sup__a rv" href="/commercial-leasing" data-nav><i>01</i><div><b>Commercial leasing</b><p>Open- and closed-end leases built around your miles, sourced at fleet pricing.</p></div></a>
    <a class="sup__i sup__a rv" href="/fleet-strategy" data-nav><i>02</i><div><b>Fleet strategy</b><p>Two kinds of vehicle health, one clear next step, and ongoing oversight.</p></div></a>
    <a class="sup__i sup__a rv" href="/fleet-reports" data-nav><i>03</i><div><b>Fleet reports</b><p>A free Fleet Forecast and the full Fleet Evaluation &amp; Strategy Report.</p></div></a>
    <a class="sup__i sup__a rv" href="/business-transitions" data-nav><i>04</i><div><b>Buying or selling a business</b><p>Fleet value, leases and obligations, documented before you close.</p></div></a>
  </div>
</div></section>

<section class="sec" id="faq"><div class="wrap faqw">
  <div><p class="k rv">Questions</p><h2 class="h2 rv">About <em>working with us</em>.</h2></div>
  <div class="acc">{faqs_html(ABOUT_FAQ)}</div>
</div></section>
''' + related(['industries', 'leasing', 'strategy', 'contact']),
 cta_h='Let&rsquo;s plan it <em>together</em>.', cta_p='Tell us about your vehicles and what&rsquo;s changing in your business.'))

# ---------------------------------------------------------------- CONTACT
CON_FAQ = [
 ('How long is a strategy call?', 'Usually 15 to 30 minutes, by phone. Bring what&rsquo;s changing in your business; we bring the questions that matter at replacement time.'),
 ('Is there any cost or obligation?', 'No. The strategy call and the complimentary Fleet Forecast are free, with no obligation.'),
 ('What should I have ready?', 'A rough list of your vehicles helps: year, make, model, mileage and what you still owe. Estimates are fine.'),
]
PAGES.append(dict(
 key='contact', path='/contact', file='page-contact.html', nav='Contact',
 title='Contact Texas Pro Fleet | Schedule a Fleet Strategy Call',
 desc='Schedule a free strategy call with Texas Pro Fleet about commercial vehicle leasing, fleet replacement planning or buying and selling a business. Serving businesses across Texas.',
 h1='Schedule a <em>strategy call</em>.', k='Contact',
 lede='A short call, by phone, about your next vehicle decision. One vehicle or an entire fleet, no obligation.',
 img=UNS('1547269257-ee55681ca2cd'), img_alt='A crew-cab pickup on the road',
 chips=[('Call us', PHONE_HREF), ('Email us', 'mailto:' + EMAIL), ('Schedule a call', '#talk')],
 hero_cta=('Schedule my call', '#talk'),
 service=None, faqs=CON_FAQ, contact=True,
 body=f'''
<section class="sec" id="reach"><div class="wrap">
  <div class="reach">
    <a class="rc rv" href="{PHONE_HREF}" data-cta="contact_phone"><span>Call</span><b>{PHONE_DISPLAY}</b><small>Talk with our fleet team</small></a>
    <a class="rc rv" href="mailto:{EMAIL}" data-cta="contact_email"><span>Email</span><b>{EMAIL}</b><small>We reply within one business day</small></a>
    <div class="rc rv"><span>Service area</span><b>Across Texas</b><small>Vehicles sourced statewide and nationwide</small></div>
  </div>
</div></section>
<!--CTA-->

<section class="sec sec--sand" id="expect"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">What to expect</p><h2 class="h2 rv">Three steps, <em>no pressure</em>.</h2></div></header>
  <ol class="steps2">
    <li class="rv"><span>01</span><b>Tell us about your vehicles</b><p>A few details in the form, or a quick call.</p></li>
    <li class="rv"><span>02</span><b>Talk it through</b><p>We ask about the work, the miles and what&rsquo;s changing, then share what we see.</p></li>
    <li class="rv"><span>03</span><b>Get a clear next step</b><p>A recommended vehicle, structure or timing, and a free Fleet Forecast if it helps.</p></li>
  </ol>
</div></section>

<section class="sec" id="faq"><div class="wrap faqw">
  <div><p class="k rv">Questions</p><h2 class="h2 rv">Before you <em>call</em>.</h2></div>
  <div class="acc">{faqs_html(CON_FAQ)}</div>
</div></section>
''' + related(['reports', 'leasing', 'strategy', 'industries']),
 cta_h='Tell us about your <em>vehicles</em>.', cta_p='We&rsquo;ll be in touch to confirm a time.'))

# ---------------------------------------------------------------- BUSINESS TRANSITIONS
BIZ_FAQ = [
 ('When should I involve you in a sale?', 'As early as possible. Restructuring fleet financing takes time, and a clean, documented fleet schedule is easier to present before the buyer&rsquo;s diligence starts.'),
 ('Can you value the vehicles in a business I&rsquo;m buying?', 'Yes. We estimate market value against payoff for every vehicle, lay out lease terms and end dates, and flag the replacements you&rsquo;ll inherit.'),
 ('Do you give tax or accounting advice?', 'No. We work alongside your CPA and deal advisors; they confirm the accounting and tax treatment.'),
 ('Is this only for large companies?', 'No. Fleets of any size matter in a transaction, from a handful of trucks to hundreds.'),
]
PAGES.append(dict(
 key='business', path='/business-transitions', file='page-business-transitions.html', nav='Buying or Selling a Business',
 title='Fleet Help When Buying or Selling a Business | Texas Pro Fleet',
 desc='Buying or selling a business in Texas? Get the fleet right before you sign: vehicle values against payoff, lease obligations, a documented fleet schedule and financing structured for how buyers value the business.',
 h1='Your fleet is <em>part of the deal</em>.', k='Buying or selling a business',
 lede='Vehicles show up on both sides of a transaction: as assets, as debt, and as a cost that shapes earnings. Get them right before you sign.',
 img=UNS('1521790797524-b2497295b8a0'), img_alt='Business owners shaking hands on a deal',
 chips=[('Selling', '#selling'), ('Buying', '#buying'), ('Fleet schedule', '#schedule'), ('Questions', '#faq')],
 service='Fleet advisory for business acquisitions and sales', faqs=BIZ_FAQ,
 body=f'''
<section class="sec" id="selling"><div class="wrap duo">
  <div class="duo__c rv" id="buying-sell">
    <p class="k">Selling a business</p><h2 class="h3">Your fleet can change <em>what buyers see</em>.</h2>
    <p>How your vehicles are financed changes where their cost lands on your books. Restructuring fleet financing before a sale can improve your cost basis and the earnings a buyer values the business on.</p>
    <ul class="ticks ticks--s"><li><b>Unlock equity</b><span>tied up in owned vehicles</span></li><li><b>Align fleet costs</b><span>with how buyers value the business</span></li><li><b>Hand buyers a clean schedule</b><span>documented vehicle by vehicle</span></li></ul>
  </div>
  <div class="duo__c duo__c--dark rv" id="buying">
    <p class="k">Buying a business</p><h2 class="h3">Know what&rsquo;s in the fleet <em>before you close</em>.</h2>
    <p>Vehicles are often among the largest assets, and liabilities, in a deal. We give you the full picture of every vehicle you&rsquo;re taking on.</p>
    <ul class="ticks ticks--s"><li><b>Market value against payoff</b><span>on every vehicle</span></li><li><b>Lease terms and end dates</b><span>and the obligations that come with them</span></li><li><b>Mileage, condition and replacements</b><span>you&rsquo;ll inherit</span></li></ul>
  </div>
</div></section>

<section class="sec sec--sand" id="schedule"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">The fleet schedule</p><h2 class="h2 rv">Every vehicle, <em>documented</em>.</h2></div>
  <p class="lede rv">Buyers and lenders want the same thing: what each vehicle is worth, what&rsquo;s owed and what&rsquo;s coming due. Here&rsquo;s the kind of schedule we prepare.</p></header>
  <div class="sch rv" role="table" aria-label="Example fleet schedule">
    <div class="sch__r sch__h" role="row"><span role="columnheader">Vehicle</span><span role="columnheader">Value</span><span role="columnheader">Owed</span><span role="columnheader">Position</span><span role="columnheader">Replace</span></div>
    <div class="sch__r" role="row"><span role="cell">2022 Ford F-250</span><span role="cell">$46,500</span><span role="cell">$31,200</span><span role="cell" class="up">+$15,300</span><span role="cell">2028</span></div>
    <div class="sch__r" role="row"><span role="cell">2020 Chevrolet Silverado 2500</span><span role="cell">$29,800</span><span role="cell">$33,100</span><span role="cell" class="dn">&minus;$3,300</span><span role="cell">Now</span></div>
    <div class="sch__r" role="row"><span role="cell">2023 Ford Transit 250</span><span role="cell" style="grid-column:span 2">Leased, ends Jun 2027</span><span role="cell">&mdash;</span><span role="cell">2027</span></div>
    <div class="sch__r" role="row"><span role="cell">2021 GMC Sierra 3500</span><span role="cell">$41,000</span><span role="cell">$24,900</span><span role="cell" class="up">+$16,100</span><span role="cell">2028</span></div>
    <div class="sch__r" role="row"><span role="cell">2019 Isuzu NPR</span><span role="cell">$27,500</span><span role="cell">$0</span><span role="cell" class="up">+$27,500</span><span role="cell">2027</span></div>
    <div class="sch__r sch__t" role="row"><span role="cell">Net fleet position</span><span role="cell"></span><span role="cell"></span><span role="cell" class="up">+$55,600</span><span role="cell">3 due in 12 mo</span></div>
  </div>
  <p class="note rv">Example only. Figures are illustrative, not valuations.</p>
</div></section>

<section class="sec sup on-dark" id="how"><div class="wrap">
  <header class="sec__head"><div><p class="k rv">How it works</p><h2 class="h2 rv">Alongside your <em>deal team</em>.</h2></div>
  <p class="lede rv">We work with your CPA, broker, attorney and lender. They confirm the accounting and tax treatment; we bring the vehicle data.</p></header>
  <div class="steps">
    <div class="step rv"><span>Step 1</span><b>Inventory the fleet</b><p>Every vehicle, its financing and its obligations, in one schedule.</p></div>
    <div class="step rv"><span>Step 2</span><b>Value and position</b><p>Market value against payoff, and where restructuring could help.</p></div>
    <div class="step rv"><span>Step 3</span><b>Plan what&rsquo;s next</b><p>Replacements and obligations mapped for the new owner.</p></div>
  </div>
</div></section>

<section class="sec" id="faq"><div class="wrap faqw">
  <div><p class="k rv">Questions</p><h2 class="h2 rv">Transactions, <em>answered</em>.</h2></div>
  <div class="acc">{faqs_html(BIZ_FAQ)}</div>
</div></section>
''' + related(['reports', 'strategy', 'leasing', 'contact']),
 cta_h='Planning a <em>transaction</em>?', cta_p='Tell us where you are in the process. We&rsquo;ll show you what the fleet means for the deal.'))

# ---------------------------------------------------------------- LEGAL
LEGAL_NOTE = '<p class="draft">Draft for review by Texas Pro Fleet&rsquo;s attorney before publishing. Bracketed items need confirmation.</p>'
PAGES.append(dict(
 key='privacy', path='/privacy-policy', file='page-privacy-policy.html', nav='Privacy',
 title='Privacy Policy | Texas Pro Fleet', desc='How Texas Pro Fleet collects, uses and protects information from website visitors, customers and portal users.',
 h1='Privacy policy', k='Legal', lede='Last updated: November 22, 2026', legal=True, faqs=[], service=None,
 body=f'''<section class="sec"><div class="wrap prose">{LEGAL_NOTE}
<p>This policy explains how [Texas Pro Fleet LLC] (&ldquo;Texas Pro Fleet,&rdquo; &ldquo;we&rdquo;) collects, uses and protects information when you use TexasProFleet.com, request a Fleet Forecast or strategy call, or use the My Fleet customer portal.</p>
<h2>Information we collect</h2>
<ul><li><b>Information you give us:</b> your name, company, phone, email and details you share in forms, such as vehicle counts, vehicle descriptions, mileage and payoff estimates.</li><li><b>Fleet and account information:</b> for customers, vehicle details (including VINs), odometer readings, financing details, reports and questions you send us through the portal or a report link.</li><li><b>Usage information:</b> pages visited, device and browser information, and similar data collected by our website platform (Wix) through cookies and analytics.</li></ul>
<h2>How we use information</h2>
<ul><li>To respond to requests, schedule calls and prepare Fleet Forecasts and reports.</li><li>To provide the My Fleet portal, track mileage, equity and warranty, and answer your questions.</li><li>To source vehicles and arrange leasing or financing you ask us to pursue.</li><li>To improve our website and services, and to keep them secure.</li></ul>
<h2>How we share information</h2>
<p>We do not sell your personal information. We share it only as needed: with service providers that run our website, portal, email and analytics; with dealerships, lenders and lessors when you ask us to pursue a vehicle, lease or financing; with advisors you direct us to work with; and when required by law.</p>
<h2>Retention and security</h2>
<p>We keep information for as long as needed to provide our services and meet legal and business requirements. We use reasonable safeguards, including private, PIN-protected report links and signed-in portal access. No method of transmission or storage is completely secure.</p>
<h2>Your choices</h2>
<p>You may ask to access, correct or delete your information, or to stop receiving marketing messages, by contacting us. You can also manage cookies in your browser settings.</p>
<h2>Children</h2><p>Our services are for businesses and are not directed to children under 13.</p>
<h2>Changes</h2><p>We may update this policy. The date at the top shows when it last changed.</p>
<h2>Contact</h2><p>[Texas Pro Fleet LLC] &middot; [mailing address] &middot; <a href="mailto:{EMAIL}">{EMAIL}</a> &middot; <a href="{PHONE_HREF}">{PHONE_DISPLAY}</a></p>
</div></section>''', cta_h=None))
PAGES.append(dict(
 key='terms', path='/terms', file='page-terms.html', nav='Terms',
 title='Terms of Use | Texas Pro Fleet', desc='Terms of use for the Texas Pro Fleet website, reports and My Fleet customer portal.',
 h1='Terms of use', k='Legal', lede='Last updated: November 22, 2026', legal=True, faqs=[], service=None,
 body=f'''<section class="sec"><div class="wrap prose">{LEGAL_NOTE}
<p>These terms apply to TexasProFleet.com, Fleet Forecasts, Fleet Evaluation &amp; Strategy Reports and the My Fleet customer portal, provided by [Texas Pro Fleet LLC] (&ldquo;Texas Pro Fleet,&rdquo; &ldquo;we&rdquo;). By using them you agree to these terms.</p>
<h2>Information, not advice</h2>
<p>Content on this website and in our forecasts and reports is general information. Vehicle values, equity, forecasts, costs and savings are estimates based on the information provided and market evidence at the time; they are not promises of future value or realizable equity. Nothing we provide is tax, legal or accounting advice. Review tax and accounting questions with your CPA, and validate valuations and contract obligations before any transaction.</p>
<h2>Leases and financing</h2>
<p>Any lease, purchase or financing is governed only by the written agreement you sign with the lessor, lender or dealer. Availability, terms and pricing depend on credit approval and the vehicle.</p>
<h2>Your account and reports</h2>
<p>Keep your portal sign-in and report PINs private. You are responsible for activity under your account and for the accuracy of information you submit, including odometer readings. We may suspend access to protect the service or other customers.</p>
<h2>Use of the website</h2>
<p>Don&rsquo;t misuse the website: no unlawful use, attempts to gain unauthorized access, or interference with its operation. Website content, design and reports are owned by Texas Pro Fleet or its licensors; reports prepared for you may be used for your business.</p>
<h2>Limitation of liability</h2>
<p>To the fullest extent permitted by law, the website and reports are provided &ldquo;as is,&rdquo; and Texas Pro Fleet is not liable for indirect or consequential losses, or for decisions made in reliance on estimates.</p>
<h2>Governing law</h2><p>These terms are governed by the laws of the State of Texas.</p>
<h2>Contact</h2><p>[Texas Pro Fleet LLC] &middot; <a href="mailto:{EMAIL}">{EMAIL}</a> &middot; <a href="{PHONE_HREF}">{PHONE_DISPLAY}</a></p>
</div></section>''', cta_h=None))

# ---------------------------------------------------------------- 404
PAGES.append(dict(
 key='404', path='/404', file='page-404.html', nav='',
 title='Page not found | Texas Pro Fleet', desc='The page you were looking for could not be found.',
 h1='This road <em>doesn&rsquo;t go through</em>.', k='Page not found', lede='The page you were looking for has moved or doesn&rsquo;t exist. Here are the best places to pick back up.',
 notfound=True, faqs=[], service=None,
 body=related(['leasing', 'strategy', 'reports', 'industries', 'about', 'contact']), cta_h=None))
