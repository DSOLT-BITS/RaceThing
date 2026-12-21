# Release policies and checklist — DRAFT

**Not ready to publish.** Publisher: David Solt, Ohio, USA. Add a public contact method, decide where the app will be distributed and whether it will be sold, verify all actual data practices and third-party terms, and obtain qualified legal review for every intended market. This is a working draft, not legal advice or a guarantee of compliance.

## 1. Privacy policy — draft

Publisher: David Solt. Contact: **[ADD PUBLIC CONTACT]**. Effective date: **[ADD DATE]**.

Race Weekend runs through DeskThing on your computer. To retrieve race data, its server component connects to OpenF1. If you configure a paid OpenF1 account, the app reads your username and password from your computer's environment variables, sends them to OpenF1 to obtain an access token, and uses that token for authorized requests. The app keeps the token in memory and does not send the credentials or token to the Car Thing display. OpenF1 receives requests and may collect information such as IP addresses according to its own policies. DeskThing, your operating system, and any distribution service may process information separately.

The current app has no analytics integration, registration, contact form, advertising, or publisher-operated backend. **Before publishing, verify these statements**, describe provider logging, storage, retention, access, user rights and requests, security practices, any international transfers, children's data practices, and all other actual data processing. Do not promise deletion or retention periods until you know who holds the data and how requests are handled.

The optional news button warns before navigating the device away from DeskThing to the official Formula 1 website. That website receives the device's request and may use its own cookies, analytics, or other tracking; it is not controlled by this app. Review and link that site's current privacy and cookie policies before release.

Third-party providers: [OpenF1](https://openf1.org/) and the optional [Formula 1 website](https://www.formula1.com/); review and link their current privacy terms. Team history is included as a bundled F1DB data snapshot and does not itself make a network request. **[ADD OTHER PROVIDERS AND THEIR POLICIES]**

## 2. Terms and conditions — draft

**[ADD EFFECTIVE DATE AND CONTACT]**. Race Weekend is an unofficial independent fan application and is not affiliated with Formula 1, the FIA, or OpenF1. Race data depends on third-party availability and may be delayed or incomplete. Live OpenF1 access requires the user's own eligible account; the OpenF1 subscription is separate from this app.

**[ADD LICENSE, ACCEPTABLE USE, SUPPORT, TERMINATION, LIMITATIONS, AND CONSUMER RIGHTS AFTER LEGAL REVIEW.]** Do not imply that liability exclusions override applicable law. Review DeskThing's distribution rules and confirm rights to use the data and marks before publishing; OpenF1 describes its free service as intended for personal, non-commercial fan use.

## 3–4. Cookies and consent — draft

The current app does not intentionally set cookies or include analytics scripts. It runs inside DeskThing, whose host environment may have separate storage or cookies; audit that environment before making broader claims. The optional external news website may set its own cookies after the user chooses to leave the app, and its own notices and controls apply. No cookie banner is included in this app because there is no optional cookie or analytics integration in the app today.

For any future site or integration, audit cookies and similar storage, identify providers, purposes and expiry, and publish an accurate cookie policy. Where consent is required, provide a real choice before optional technology starts, with equally clear accept/reject controls, a way to change or withdraw consent, and persisted choices. Do not add a decorative banner that permits tracking before consent.

## 5. Refund policy — draft

Pricing and distribution are undecided. **[DECIDE WHETHER THE APP IS FREE OR PAID; ADD THE ACTUAL REFUND PROCESS, ELIGIBILITY, TIMEFRAMES, CONTACT, AND ANY PLATFORM OR LEGAL REQUIREMENTS.]** Any OpenF1 subscription is purchased separately and is subject to OpenF1's terms. Do not publish a refund promise that has not been agreed.

## 6–9. Forms, data minimization, analytics and embeds

- There are currently no app forms, optional app tracking, or embedded third-party media. The news button can navigate to a third-party website after a warning. Environment variables are configured outside the app.
- Analytics is requested as **opt-in** but is **not implemented**. Before adding it, select a provider, identify the events and data collected, update the policy, obtain legally valid opt-in consent before loading or sending anything, provide refusal and withdrawal, and test that no tracking occurs without consent.
- If adding forms, explain the purpose and handling of each field, use specific unchecked consent where required, and avoid bundling marketing consent with essential app use.
- Collect only information needed for a stated purpose. Review any host and provider logs and retention. Never ask users to post credentials publicly.
- Review the privacy, performance, licensing and consent implications before adding third-party embeds; do not load optional embeds before any required consent.

## 10–14. Accessibility

- The app includes keyboard-operable celebration controls, a focusable standings region, visible focus indicators, and reduced-motion support. It has no forms.
- Before release, test on the actual Car Thing and with a keyboard and screen reader. Verify text size, scrollability, focus order and every foreground/background combination, including team colors. Aim for WCAG 2.2 AA and fix issues found; no accessibility certification is claimed.
- Give meaningful future images useful alternative text, mark decorative images appropriately, label every form field, provide clear errors and keyboard operation, and use descriptive button labels.

## 15–20. Publication and legal review

- Do not add invented reviews, testimonials, endorsements, performance claims, or statements of official affiliation. Substantiate claims and keep screenshots representative.
- Add accurate publisher/business name, public contact, and other details required by the chosen platform and jurisdictions.
- Use only images, audio, video, logos, fonts, and other assets you have rights to use. Verify rights to the supplied app icon before distribution; names, data, and marks may have separate rights.
- Verify API, data, trademark, open-source dependency and distribution rights, particularly for commercial distribution or redistribution. Do not assume a paid API subscription grants resale rights.
- Review Ohio, US federal, and all other applicable laws based on audience and distribution, including privacy, children's data, accessibility, consumer protection, refunds and breach response. The user's location alone does not determine all applicable laws.
- Have a qualified professional review the completed notices, product behavior, platform rules and unresolved risks before release. Keep the notices updated whenever data use or business practices change.
