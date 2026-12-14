// =====================================================================
// TEXAS PRO FLEET · SITE PAGES · page code (Velo) · v2
// Paste this SAME code into the page code of EACH of these pages:
//   /commercial-leasing  /fleet-strategy  /fleet-reports  /about  /contact
//   /business-transitions  /privacy-policy  /terms  and the 404 (Page not found) page
// Each page has one HTML embed with the ID  html1  showing that page's embed file.
// It sets the page's search title, description, social preview and structured data,
// moves between pages, and saves form leads into the same Leads collection as the home page.
// Leads fields: form, name, company, phone, email, vehicleCount, timing, changing, preference,
//               vehicle, mileage, annualMiles, payoff, page, utm, submittedAt
// =====================================================================

import wixData from 'wix-data';
import wixLocationFrontend from 'wix-location-frontend';
import wixSeoFrontend from 'wix-seo-frontend';
import wixWindowFrontend from 'wix-window-frontend';

const EMBED_ID = '#html1';
const LEADS = 'Leads';

// Search title, description and structured data for every page (built from the page content)
const SEO = {
    "commercial-leasing": {
        "key": "leasing",
        "title": "Commercial Vehicle Leasing in Texas | Texas Pro Fleet",
        "description": "Commercial vehicle leasing for Texas businesses: open- and closed-end leases built around your miles, any make or model through nine company-owned dealerships, and lease vs. buy compared side by side.",
        "noindex": false,
        "og": {
            "title": "Commercial Vehicle Leasing in Texas | Texas Pro Fleet",
            "description": "Commercial vehicle leasing for Texas businesses: open- and closed-end leases built around your miles, any make or model through nine company-owned dealerships, and lease vs. buy compared side by side.",
            "image": "https://images.unsplash.com/photo-1587813369290-091c9d432daf?auto=format&fit=crop&q=75&w=2000",
            "url": "https://www.texasprofleet.com/commercial-leasing"
        },
        "ld": {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": "https://www.texasprofleet.com/#org",
                    "name": "Texas Pro Fleet",
                    "url": "https://www.texasprofleet.com/",
                    "logo": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
                    "telephone": "+1-713-715-4653",
                    "email": "luke.prentiss@dmautoleasing.com",
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "description": "Commercial vehicle leasing and fleet strategy for growing businesses across Texas."
                },
                {
                    "@type": "WebPage",
                    "@id": "https://www.texasprofleet.com/commercial-leasing#page",
                    "url": "https://www.texasprofleet.com/commercial-leasing",
                    "name": "Commercial Vehicle Leasing in Texas | Texas Pro Fleet",
                    "description": "Commercial vehicle leasing for Texas businesses: open- and closed-end leases built around your miles, any make or model through nine company-owned dealerships, and lease vs. buy compared side by side.",
                    "isPartOf": {
                        "@type": "WebSite",
                        "url": "https://www.texasprofleet.com/",
                        "name": "Texas Pro Fleet"
                    },
                    "publisher": {
                        "@id": "https://www.texasprofleet.com/#org"
                    }
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://www.texasprofleet.com/"
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "Commercial Leasing",
                            "item": "https://www.texasprofleet.com/commercial-leasing"
                        }
                    ]
                },
                {
                    "@type": "Service",
                    "name": "Commercial vehicle leasing",
                    "serviceType": "Commercial vehicle leasing",
                    "provider": {
                        "@id": "https://www.texasprofleet.com/#org"
                    },
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "url": "https://www.texasprofleet.com/commercial-leasing",
                    "description": "Commercial vehicle leasing for Texas businesses: open- and closed-end leases built around your miles, any make or model through nine company-owned dealerships, and lease vs. buy compared side by side."
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": "What is the difference between an open-end and a closed-end lease?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "In a closed-end lease you return the vehicle at the end and settle only the agreed mileage and wear terms; the lessor carries the resale risk. In an open-end lease, common for commercial fleets, you share in the vehicle’s value at the end, for better or worse, usually with more flexibility on mileage. We help you choose the one that fits how each vehicle is used."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Can I lease if my vehicles drive high miles?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Yes. Commercial leases were built for high-mileage use. Your payment is matched to the depreciation those miles create, and the structure is set around the miles you actually drive."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Should my business lease or buy?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "It depends on how long you keep the vehicle, how many miles it runs and your cash flow. We compare both over your expected holding period and show you the numbers side by side."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Can upfits, racks and bodies be part of the lease?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "In many cases, yes. We plan the body and equipment with the vehicle so the full working vehicle is in your numbers. What can be included depends on the lender and the equipment."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Do you work with businesses that only need one vehicle?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Yes. There are no minimums. One vehicle gets the same planning as an entire fleet."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Can you find a specific make or model?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Yes. Tell us what the vehicle needs to do, or the exact truck you have in mind, and we’ll source it at fleet pricing across every make."
                            }
                        }
                    ]
                }
            ]
        }
    },
    "fleet-strategy": {
        "key": "strategy",
        "title": "Fleet Strategy & Replacement Planning | Texas Pro Fleet",
        "description": "Fleet strategy for Texas businesses: track every vehicle’s physical and financial health, get a clear keep, monitor, replace or add call, and time replacements before repairs and lost equity cost you.",
        "noindex": false,
        "og": {
            "title": "Fleet Strategy & Replacement Planning | Texas Pro Fleet",
            "description": "Fleet strategy for Texas businesses: track every vehicle’s physical and financial health, get a clear keep, monitor, replace or add call, and time replacements before repairs and lost equity cost you.",
            "image": "https://static.wixstatic.com/media/d12b1c_42b01c71b45d4d118ce3c7332ee3573e~mv2.png",
            "url": "https://www.texasprofleet.com/fleet-strategy"
        },
        "ld": {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": "https://www.texasprofleet.com/#org",
                    "name": "Texas Pro Fleet",
                    "url": "https://www.texasprofleet.com/",
                    "logo": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
                    "telephone": "+1-713-715-4653",
                    "email": "luke.prentiss@dmautoleasing.com",
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "description": "Commercial vehicle leasing and fleet strategy for growing businesses across Texas."
                },
                {
                    "@type": "WebPage",
                    "@id": "https://www.texasprofleet.com/fleet-strategy#page",
                    "url": "https://www.texasprofleet.com/fleet-strategy",
                    "name": "Fleet Strategy & Replacement Planning | Texas Pro Fleet",
                    "description": "Fleet strategy for Texas businesses: track every vehicle’s physical and financial health, get a clear keep, monitor, replace or add call, and time replacements before repairs and lost equity cost you.",
                    "isPartOf": {
                        "@type": "WebSite",
                        "url": "https://www.texasprofleet.com/",
                        "name": "Texas Pro Fleet"
                    },
                    "publisher": {
                        "@id": "https://www.texasprofleet.com/#org"
                    }
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://www.texasprofleet.com/"
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "Fleet Strategy",
                            "item": "https://www.texasprofleet.com/fleet-strategy"
                        }
                    ]
                },
                {
                    "@type": "Service",
                    "name": "Fleet strategy and replacement planning",
                    "serviceType": "Fleet strategy and replacement planning",
                    "provider": {
                        "@id": "https://www.texasprofleet.com/#org"
                    },
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "url": "https://www.texasprofleet.com/fleet-strategy",
                    "description": "Fleet strategy for Texas businesses: track every vehicle’s physical and financial health, get a clear keep, monitor, replace or add call, and time replacements before repairs and lost equity cost you."
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": "What does fleet strategy actually include?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "An evaluation of every vehicle (value, payoff, mileage, warranty and cost to run), a clear Keep, Monitor, Replace or Add call for each, a 36-month replacement and capital plan, and ongoing oversight between reports."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "How often do you review the fleet?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "We track mileage, equity and warranty continuously from your quarterly mileage updates, and refresh your Fleet Evaluation & Strategy Report as your fleet changes."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Do I need a big fleet for this to be worth it?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "No. One vehicle is planned the same way as a hundred. Smaller fleets often benefit most, because one badly timed replacement is a bigger share of the budget."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "How do I report mileage?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Through your My Fleet customer portal, about once a quarter. It takes a minute and keeps your values, equity and warranty tracking current."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Do you replace our accountant or fleet manager?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "No. We work alongside them. We provide the vehicle data, timing and options; your team and your CPA make the call."
                            }
                        }
                    ]
                }
            ]
        }
    },
    "fleet-reports": {
        "key": "reports",
        "title": "Free Fleet Forecast & Fleet Strategy Report | Texas Pro Fleet",
        "description": "Request a complimentary Fleet Forecast: estimated equity, mileage and warranty exposure and three next steps for your vehicles. Explore a full interactive sample Fleet Evaluation & Strategy Report.",
        "noindex": false,
        "og": {
            "title": "Free Fleet Forecast & Fleet Strategy Report | Texas Pro Fleet",
            "description": "Request a complimentary Fleet Forecast: estimated equity, mileage and warranty exposure and three next steps for your vehicles. Explore a full interactive sample Fleet Evaluation & Strategy Report.",
            "image": "https://static.wixstatic.com/media/d12b1c_f08267691f9f4b85ac2652634e9881b5~mv2.png",
            "url": "https://www.texasprofleet.com/fleet-reports"
        },
        "ld": {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": "https://www.texasprofleet.com/#org",
                    "name": "Texas Pro Fleet",
                    "url": "https://www.texasprofleet.com/",
                    "logo": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
                    "telephone": "+1-713-715-4653",
                    "email": "luke.prentiss@dmautoleasing.com",
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "description": "Commercial vehicle leasing and fleet strategy for growing businesses across Texas."
                },
                {
                    "@type": "WebPage",
                    "@id": "https://www.texasprofleet.com/fleet-reports#page",
                    "url": "https://www.texasprofleet.com/fleet-reports",
                    "name": "Free Fleet Forecast & Fleet Strategy Report | Texas Pro Fleet",
                    "description": "Request a complimentary Fleet Forecast: estimated equity, mileage and warranty exposure and three next steps for your vehicles. Explore a full interactive sample Fleet Evaluation & Strategy Report.",
                    "isPartOf": {
                        "@type": "WebSite",
                        "url": "https://www.texasprofleet.com/",
                        "name": "Texas Pro Fleet"
                    },
                    "publisher": {
                        "@id": "https://www.texasprofleet.com/#org"
                    }
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://www.texasprofleet.com/"
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "Reports",
                            "item": "https://www.texasprofleet.com/fleet-reports"
                        }
                    ]
                },
                {
                    "@type": "Service",
                    "name": "Fleet evaluation and strategy reports",
                    "serviceType": "Fleet evaluation and strategy reports",
                    "provider": {
                        "@id": "https://www.texasprofleet.com/#org"
                    },
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "url": "https://www.texasprofleet.com/fleet-reports",
                    "description": "Request a complimentary Fleet Forecast: estimated equity, mileage and warranty exposure and three next steps for your vehicles. Explore a full interactive sample Fleet Evaluation & Strategy Report."
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": "Is the Fleet Forecast really free?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Yes. The complimentary Fleet Forecast is a 2–3 page snapshot of your fleet with no obligation. We walk you through it by phone."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "What do I need to request one?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Start with one vehicle: the year, make and model, current mileage, miles per year and an estimated payoff. Estimates are fine. Have the VIN handy if you can."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "How is the full report different?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "The full Fleet Evaluation & Strategy Report covers every vehicle in depth: equity, 12, 24 and 36-month forecasts, replacement priorities, cost per mile, warranty exposure, a 36-month calendar and an action plan."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Are the values guaranteed?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "No. Values and forecasts are estimates based on the information provided and current market evidence. They guide decisions; they are not promises of future value. Confirm tax and accounting questions with your CPA."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Who sees my report?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Your report is shared with you through a private link with a PIN, or in your My Fleet portal. It isn’t public."
                            }
                        }
                    ]
                }
            ]
        }
    },
    "about": {
        "key": "about",
        "title": "About Texas Pro Fleet | Fleet Leasing & Strategy for Texas Businesses",
        "description": "Texas Pro Fleet helps Texas businesses acquire, manage and replace vehicles with fleet pricing, commercial leasing and ongoing fleet strategy, backed by nine company-owned dealerships and 50+ years of experience.",
        "noindex": false,
        "og": {
            "title": "About Texas Pro Fleet | Fleet Leasing & Strategy for Texas Businesses",
            "description": "Texas Pro Fleet helps Texas businesses acquire, manage and replace vehicles with fleet pricing, commercial leasing and ongoing fleet strategy, backed by nine company-owned dealerships and 50+ years of experience.",
            "image": "https://images.unsplash.com/photo-1746311528667-1038fe0c8c46?auto=format&fit=crop&q=75&w=2000",
            "url": "https://www.texasprofleet.com/about"
        },
        "ld": {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": "https://www.texasprofleet.com/#org",
                    "name": "Texas Pro Fleet",
                    "url": "https://www.texasprofleet.com/",
                    "logo": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
                    "telephone": "+1-713-715-4653",
                    "email": "luke.prentiss@dmautoleasing.com",
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "description": "Commercial vehicle leasing and fleet strategy for growing businesses across Texas."
                },
                {
                    "@type": "WebPage",
                    "@id": "https://www.texasprofleet.com/about#page",
                    "url": "https://www.texasprofleet.com/about",
                    "name": "About Texas Pro Fleet | Fleet Leasing & Strategy for Texas Businesses",
                    "description": "Texas Pro Fleet helps Texas businesses acquire, manage and replace vehicles with fleet pricing, commercial leasing and ongoing fleet strategy, backed by nine company-owned dealerships and 50+ years of experience.",
                    "isPartOf": {
                        "@type": "WebSite",
                        "url": "https://www.texasprofleet.com/",
                        "name": "Texas Pro Fleet"
                    },
                    "publisher": {
                        "@id": "https://www.texasprofleet.com/#org"
                    }
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://www.texasprofleet.com/"
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "About Us",
                            "item": "https://www.texasprofleet.com/about"
                        }
                    ]
                },
                {
                    "@type": "AboutPage",
                    "url": "https://www.texasprofleet.com/about",
                    "name": "About Texas Pro Fleet"
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": "Where do you work?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "We serve businesses across Texas, and we source vehicles through our dealerships and a nationwide dealer network."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Do you only lease, or do you also help with purchases?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Both. We compare leasing and buying for your situation, and help with sourcing, financing structure and replacement planning either way."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Is there a minimum fleet size?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "No. We work with one vehicle or an entire fleet."
                            }
                        }
                    ]
                }
            ]
        }
    },
    "contact": {
        "key": "contact",
        "title": "Contact Texas Pro Fleet | Schedule a Fleet Strategy Call",
        "description": "Schedule a free strategy call with Texas Pro Fleet about commercial vehicle leasing, fleet replacement planning or buying and selling a business. Serving businesses across Texas.",
        "noindex": false,
        "og": {
            "title": "Contact Texas Pro Fleet | Schedule a Fleet Strategy Call",
            "description": "Schedule a free strategy call with Texas Pro Fleet about commercial vehicle leasing, fleet replacement planning or buying and selling a business. Serving businesses across Texas.",
            "image": "https://images.unsplash.com/photo-1547269257-ee55681ca2cd?auto=format&fit=crop&q=75&w=2000",
            "url": "https://www.texasprofleet.com/contact"
        },
        "ld": {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": "https://www.texasprofleet.com/#org",
                    "name": "Texas Pro Fleet",
                    "url": "https://www.texasprofleet.com/",
                    "logo": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
                    "telephone": "+1-713-715-4653",
                    "email": "luke.prentiss@dmautoleasing.com",
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "description": "Commercial vehicle leasing and fleet strategy for growing businesses across Texas."
                },
                {
                    "@type": "WebPage",
                    "@id": "https://www.texasprofleet.com/contact#page",
                    "url": "https://www.texasprofleet.com/contact",
                    "name": "Contact Texas Pro Fleet | Schedule a Fleet Strategy Call",
                    "description": "Schedule a free strategy call with Texas Pro Fleet about commercial vehicle leasing, fleet replacement planning or buying and selling a business. Serving businesses across Texas.",
                    "isPartOf": {
                        "@type": "WebSite",
                        "url": "https://www.texasprofleet.com/",
                        "name": "Texas Pro Fleet"
                    },
                    "publisher": {
                        "@id": "https://www.texasprofleet.com/#org"
                    }
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://www.texasprofleet.com/"
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "Contact",
                            "item": "https://www.texasprofleet.com/contact"
                        }
                    ]
                },
                {
                    "@type": "ContactPage",
                    "url": "https://www.texasprofleet.com/contact",
                    "name": "Contact Texas Pro Fleet"
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": "How long is a strategy call?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Usually 15 to 30 minutes, by phone. Bring what’s changing in your business; we bring the questions that matter at replacement time."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Is there any cost or obligation?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "No. The strategy call and the complimentary Fleet Forecast are free, with no obligation."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "What should I have ready?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "A rough list of your vehicles helps: year, make, model, mileage and what you still owe. Estimates are fine."
                            }
                        }
                    ]
                }
            ]
        }
    },
    "business-transitions": {
        "key": "business",
        "title": "Fleet Help When Buying or Selling a Business | Texas Pro Fleet",
        "description": "Buying or selling a business in Texas? Get the fleet right before you sign: vehicle values against payoff, lease obligations, a documented fleet schedule and financing structured for how buyers value the business.",
        "noindex": false,
        "og": {
            "title": "Fleet Help When Buying or Selling a Business | Texas Pro Fleet",
            "description": "Buying or selling a business in Texas? Get the fleet right before you sign: vehicle values against payoff, lease obligations, a documented fleet schedule and financing structured for how buyers value the business.",
            "image": "https://images.unsplash.com/photo-1521790797524-b2497295b8a0?auto=format&fit=crop&q=75&w=2000",
            "url": "https://www.texasprofleet.com/business-transitions"
        },
        "ld": {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": "https://www.texasprofleet.com/#org",
                    "name": "Texas Pro Fleet",
                    "url": "https://www.texasprofleet.com/",
                    "logo": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
                    "telephone": "+1-713-715-4653",
                    "email": "luke.prentiss@dmautoleasing.com",
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "description": "Commercial vehicle leasing and fleet strategy for growing businesses across Texas."
                },
                {
                    "@type": "WebPage",
                    "@id": "https://www.texasprofleet.com/business-transitions#page",
                    "url": "https://www.texasprofleet.com/business-transitions",
                    "name": "Fleet Help When Buying or Selling a Business | Texas Pro Fleet",
                    "description": "Buying or selling a business in Texas? Get the fleet right before you sign: vehicle values against payoff, lease obligations, a documented fleet schedule and financing structured for how buyers value the business.",
                    "isPartOf": {
                        "@type": "WebSite",
                        "url": "https://www.texasprofleet.com/",
                        "name": "Texas Pro Fleet"
                    },
                    "publisher": {
                        "@id": "https://www.texasprofleet.com/#org"
                    }
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://www.texasprofleet.com/"
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "Buying or Selling a Business",
                            "item": "https://www.texasprofleet.com/business-transitions"
                        }
                    ]
                },
                {
                    "@type": "Service",
                    "name": "Fleet advisory for business acquisitions and sales",
                    "serviceType": "Fleet advisory for business acquisitions and sales",
                    "provider": {
                        "@id": "https://www.texasprofleet.com/#org"
                    },
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "url": "https://www.texasprofleet.com/business-transitions",
                    "description": "Buying or selling a business in Texas? Get the fleet right before you sign: vehicle values against payoff, lease obligations, a documented fleet schedule and financing structured for how buyers value the business."
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": "When should I involve you in a sale?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "As early as possible. Restructuring fleet financing takes time, and a clean, documented fleet schedule is easier to present before the buyer’s diligence starts."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Can you value the vehicles in a business I’m buying?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "Yes. We estimate market value against payoff for every vehicle, lay out lease terms and end dates, and flag the replacements you’ll inherit."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Do you give tax or accounting advice?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "No. We work alongside your CPA and deal advisors; they confirm the accounting and tax treatment."
                            }
                        },
                        {
                            "@type": "Question",
                            "name": "Is this only for large companies?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": "No. Fleets of any size matter in a transaction, from a handful of trucks to hundreds."
                            }
                        }
                    ]
                }
            ]
        }
    },
    "privacy-policy": {
        "key": "privacy",
        "title": "Privacy Policy | Texas Pro Fleet",
        "description": "How Texas Pro Fleet collects, uses and protects information from website visitors, customers and portal users.",
        "noindex": false,
        "og": {
            "title": "Privacy Policy | Texas Pro Fleet",
            "description": "How Texas Pro Fleet collects, uses and protects information from website visitors, customers and portal users.",
            "image": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
            "url": "https://www.texasprofleet.com/privacy-policy"
        },
        "ld": {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": "https://www.texasprofleet.com/#org",
                    "name": "Texas Pro Fleet",
                    "url": "https://www.texasprofleet.com/",
                    "logo": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
                    "telephone": "+1-713-715-4653",
                    "email": "luke.prentiss@dmautoleasing.com",
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "description": "Commercial vehicle leasing and fleet strategy for growing businesses across Texas."
                },
                {
                    "@type": "WebPage",
                    "@id": "https://www.texasprofleet.com/privacy-policy#page",
                    "url": "https://www.texasprofleet.com/privacy-policy",
                    "name": "Privacy Policy | Texas Pro Fleet",
                    "description": "How Texas Pro Fleet collects, uses and protects information from website visitors, customers and portal users.",
                    "isPartOf": {
                        "@type": "WebSite",
                        "url": "https://www.texasprofleet.com/",
                        "name": "Texas Pro Fleet"
                    },
                    "publisher": {
                        "@id": "https://www.texasprofleet.com/#org"
                    }
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://www.texasprofleet.com/"
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "Privacy",
                            "item": "https://www.texasprofleet.com/privacy-policy"
                        }
                    ]
                }
            ]
        }
    },
    "terms": {
        "key": "terms",
        "title": "Terms of Use | Texas Pro Fleet",
        "description": "Terms of use for the Texas Pro Fleet website, reports and My Fleet customer portal.",
        "noindex": false,
        "og": {
            "title": "Terms of Use | Texas Pro Fleet",
            "description": "Terms of use for the Texas Pro Fleet website, reports and My Fleet customer portal.",
            "image": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
            "url": "https://www.texasprofleet.com/terms"
        },
        "ld": {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": "https://www.texasprofleet.com/#org",
                    "name": "Texas Pro Fleet",
                    "url": "https://www.texasprofleet.com/",
                    "logo": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
                    "telephone": "+1-713-715-4653",
                    "email": "luke.prentiss@dmautoleasing.com",
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "description": "Commercial vehicle leasing and fleet strategy for growing businesses across Texas."
                },
                {
                    "@type": "WebPage",
                    "@id": "https://www.texasprofleet.com/terms#page",
                    "url": "https://www.texasprofleet.com/terms",
                    "name": "Terms of Use | Texas Pro Fleet",
                    "description": "Terms of use for the Texas Pro Fleet website, reports and My Fleet customer portal.",
                    "isPartOf": {
                        "@type": "WebSite",
                        "url": "https://www.texasprofleet.com/",
                        "name": "Texas Pro Fleet"
                    },
                    "publisher": {
                        "@id": "https://www.texasprofleet.com/#org"
                    }
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://www.texasprofleet.com/"
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "Terms",
                            "item": "https://www.texasprofleet.com/terms"
                        }
                    ]
                }
            ]
        }
    },
    "404": {
        "key": "404",
        "title": "Page not found | Texas Pro Fleet",
        "description": "The page you were looking for could not be found.",
        "noindex": true,
        "og": {
            "title": "Page not found | Texas Pro Fleet",
            "description": "The page you were looking for could not be found.",
            "image": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
            "url": "https://www.texasprofleet.com/404"
        },
        "ld": {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": "https://www.texasprofleet.com/#org",
                    "name": "Texas Pro Fleet",
                    "url": "https://www.texasprofleet.com/",
                    "logo": "https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png",
                    "telephone": "+1-713-715-4653",
                    "email": "luke.prentiss@dmautoleasing.com",
                    "areaServed": {
                        "@type": "State",
                        "name": "Texas"
                    },
                    "description": "Commercial vehicle leasing and fleet strategy for growing businesses across Texas."
                },
                {
                    "@type": "WebPage",
                    "@id": "https://www.texasprofleet.com/404#page",
                    "url": "https://www.texasprofleet.com/404",
                    "name": "Page not found | Texas Pro Fleet",
                    "description": "The page you were looking for could not be found.",
                    "isPartOf": {
                        "@type": "WebSite",
                        "url": "https://www.texasprofleet.com/",
                        "name": "Texas Pro Fleet"
                    },
                    "publisher": {
                        "@id": "https://www.texasprofleet.com/#org"
                    }
                }
            ]
        }
    }
};

// If a page's URL slug was left as Wix created it, it still gets the right SEO.
// (Set the slugs to the ones above so the links between pages land correctly.)
const ALIASES = {
    'about-us': 'about',
    'buying-or-selling-a-business': 'business-transitions',
    'business': 'business-transitions',
    'privacy': 'privacy-policy',
    'terms-of-use': 'terms',
    'terms-and-conditions': 'terms',
    'contact-us': 'contact',
    'reports': 'fleet-reports',
    'fleet-forecast': 'fleet-reports'
};

$w.onReady(function () {
    const embed = $w(EMBED_ID);
    const path = (wixLocationFrontend.path || []).join('/').toLowerCase();
    const seo = SEO[path] || SEO[ALIASES[path]] || SEO['404'];
    const goTo = String((wixLocationFrontend.query || {}).go || '');

    setSeo(seo);

    embed.onMessage(async (event) => {
        const msg = event.data;
        if (!msg || typeof msg !== 'object') return;
        switch (msg.type) {
            case 'site-hello':
                if (goTo) embed.postMessage({ type: 'site-go', id: goTo });
                break;
            case 'lp-nav':
            case 'ind-nav': {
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
                    preference: d.preference || (msg.form === 'equity_forecast' ? 'forecast' : 'schedule'),
                    vehicle: d.vehicle || '',
                    mileage: d.mileage || '',
                    annualMiles: d.annual_miles || '',
                    payoff: d.payoff || '',
                    page: msg.page || seo.key,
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

function setSeo(seo) {
    try {
        wixSeoFrontend.setTitle(seo.title);
        const tags = [
            { name: 'description', content: seo.description },
            { property: 'og:title', content: seo.og.title },
            { property: 'og:description', content: seo.og.description },
            { property: 'og:image', content: seo.og.image },
            { property: 'og:url', content: seo.og.url },
            { property: 'og:type', content: 'website' },
            { name: 'twitter:card', content: 'summary_large_image' }
        ];
        if (seo.noindex) tags.push({ name: 'robots', content: 'noindex' });
        wixSeoFrontend.setMetaTags(tags);
        wixSeoFrontend.setStructuredData([seo.ld]);
    } catch (e) { /* SEO is best effort; never block the page */ }
}

function track(eventName, detail) {
    try {
        wixWindowFrontend.trackEvent('CustomEvent', { eventCategory: 'site', eventAction: eventName, eventLabel: detail ? JSON.stringify(detail) : '' });
    } catch (e) { /* analytics must never block the page */ }
}
