# DealLens US commercial playbook

Research snapshot dated December 2, 2026. Search results are a qualitative sample. They establish competing pages and plausible buyer tasks. Search Console US impressions, clicks and query reports are required to validate the opportunity. No traffic, volume, revenue or approval is inferred.

## Competitive positioning

| Site | Observable advantage | DealLens response |
| --- | --- | --- |
| [RTINGS](https://www.rtings.com/monitor/learn/how-we-test) | Comparable first-party measurements and a consistent test bench for US-available monitors. | Use manufacturer-documented constraints and transparent calculations. Build a lab and evidence process before publishing any testing claims. |
| [Slickdeals](https://slickdeals.net/corp/how-slickdeals-works/) | Community voting surfaces offers and alerts bring shoppers back. | Start with reusable checks at a purchase decision. Saved profiles or alerts need repeat usage, accurate data and an operating model. |
| [camelcamelcamel](https://izer.camelcamelcamel.com/features) | Amazon price history, alerts and listing-level context support purchase timing. | Use shopper-supplied figures for cost comparisons. Price history requires an authorized data source, coverage and maintenance. |

Competitive wedge: exact-listing fit and true setup cost. The tools are useful before any retailer click, and the buyer supplies the constraints. A credible result shows what passes, what falls short and what remains unverified.

## Purchase-intent tests

| Query to monitor in US Search Console | Evidence and intent | Trial |
| --- | --- | --- |
| “will this USB-C dock charge my laptop and run two monitors” and “65W laptop 60W dock compatible” | Existing [dock power calculators](https://devicecalc.com/monitor/usb-c-dock-power-budget-calculator/) and [manufacturer power and display tables](https://downloads.dell.com/topicspdf/dell-wd19-130w-dock_Users-Guide_en-us.pdf) address parts of a pre-purchase compatibility check. | One tool checks host watts, documented display count and missing-accessory cost, with an explicit unknown state and cross-links from laptop and monitor guides. |
| “compare two carry on bags including wheels” and “carry on fits both flights before buying” | [CarryOnChecker](https://carryonchecker.net/) compares airlines for one measured bag. [American Airlines](https://www.aa.com/i18n/travel-info/baggage/carry-on-baggage.jsp) publishes its own constraints. A buyer choosing between two listings has a narrower comparison task. | Compare both candidates against the stricter per-side limits entered for actual routes. Show clearance and preserve links to airline rules. |
| “bare drill vs kit with battery and charger” | [DeWalt kit contents](https://www.dewalt.com/en-us/product/dcd771c2/20v-max-compact-drilldriver-kit-2-batteries) illustrate the real SKU distinction. [Comparable tools](https://sanderhq.com/tools/cordless-sander-kit-vs-bare-tool-cost-calculator/) exist for adjacent categories. | Use the existing drill worksheet and check whether GSC shows impressions for bare-tool and kit queries before building another page. |

## Policy and quality audit

- [Google AdSense readiness](https://support.google.com/adsense/answer/7299563) emphasizes original material and easy navigation. The homepage now leads with a task, both new pages provide worked examples and primary sources, and articles link to the matching tools. Google restricts ads on navigation or low-value screens. This release removes the loader from the guide directory, category navigation, markets and contact/legal screens. Keep the new tools free of ads while establishing the experience. The remaining substantive guide placements and the root ownership and ads.txt files are retained. Google account-side Auto ads configuration and actual placements need verification. [Google publisher inventory policy](https://support.google.com/publisherpolicies/answer/11112688)
- Amazon handoffs are clearly identified as paid destinations. Show current retailer terms at the retailer, use only configured attribution, and keep the tools useful before the shopper clicks. Account-side check: confirm the production site is listed in Associates Central and the configured tag is eligible. [Amazon disclosure guidance](https://affiliate-program.amazon.com/help/node/topic/GHQNZAU6669EZS98)
- Verify index eligibility through canonical URLs, HTTP responses, internal links, sitemap and robots. Confirm actual indexing and Google-selected canonicals with the property’s URL Inspection and Page Indexing reports. [Search Console documentation](https://support.google.com/webmasters/answer/9012289/)

## Weekly KPI scorecard

| KPI | Definition / source | Initial decision rule |
| --- | --- | --- |
| US organic discovery | GSC clicks, impressions and CTR, US filter, grouped by landing page and query cluster. | Collect the first complete 28-day window. Compare equivalent 28-day periods and the same landing pages. Prioritize a page when impressions rise and CTR lags its comparable queries. |
| US organic engagement | GA4 engaged sessions / sessions, US and Organic Search, for the landing page cohort. | Establish the opt-in baseline. Track consent coverage separately and avoid treating GA4 as complete traffic. |
| Tool completion | Share of consenting US organic sessions on a fit page with at least one `shopping_tool_complete` event. | Initial hypothesis: at least 25% when 100 measured fit-page sessions are available. Inspect form abandonment and device mix before changing the design. |
| Affiliate intent | Share of consenting organic landing sessions with a tagged `retailer_outbound_click` or `retailer_search_submit` event. Deduplicate within sessions. | Compare cohorts over equal periods. Preserve completion and usability while evaluating changes. |
| Retail conversion | Associates ordered items divided by Associates clicks for the configured tag and reporting period. Label it items per click, since an order can contain multiple units. | Use Associates figures for both sides. Review delivered/returned items next to orders. Do not infer US organic attribution from a tag shared across channels. |
| Revenue and contribution | Associates earned fees after adjustments, verified AdSense earnings if available, direct costs, and fees per Associates click. | Track monthly. Test incrementality before spending. Net earnings provide the ceiling for paid experiments. |

Validate GA4 ingestion with a single account-authorized DebugView session and check registration of the event parameters `tool`, `source_page` and `affiliate_tag_present` only if needed in reports. Do not send form values or raw retailer queries in custom events. Use aggregate sessions with the events, not raw clicks, for the session conversion rate. Audit the property’s Enhanced Measurement settings separately. If built-in outbound clicks are enabled, keep them separate from custom affiliate events and inspect their collected parameters.

## Personalized shopping assistant feasibility

Start with the current structured tools and measure whether shoppers repeatedly need help interpreting manufacturer tables. A useful first AI pilot would explain verified evidence and ask for missing compatibility constraints. Keep arithmetic, compatibility rules and retailer link construction deterministic. Keep user input behind a hosted server endpoint, store provider credentials server-side, accept a bounded input schema, enforce rate and spend limits, and retrieve from an allowlist of trusted documents. Treat retrieved text as data. Require evidence for compatibility and use an explicit unknown state. Exclude PII and raw queries from analytics and minimize storage. Add citation accuracy and injection-resistance tests, expiration for research data, and a way to disable the feature without disrupting tools.

Planning estimate, not a quote: roughly 5–10 engineer-days for one bounded pilot with retrieval, evaluation and abuse controls. At the published GPT-5.4 mini rates of $0.75 per million input tokens and $4.50 per million output tokens, a 2,000-input/500-output turn is about $0.00375. Ten thousand such turns would be $37.50 in model usage, before hosting, retrieval, retries, monitoring and any extra reasoning tokens. Validate pricing again before a purchase. A paid trial needs owner approval, a hard spend cap and a success metric based on incremental earnings or improved completion. No paid service was enabled. [Model pricing](https://developers.openai.com/api/docs/models/gpt-5.4-mini)
