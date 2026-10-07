# Public UI and UX audit — IEEE NCIT

Date: 6 October 2026

Reviewed application: http://localhost:3001
Scope: the public website and the CMS capabilities that supply public content.

The site has a useful visual foundation, but at the start of this review it was not ready to serve as a reliable public home for the branch. It explained the organization better than it helped a student participate. Several visible features also implied facts or completed actions that the data and implementation could not support.

The initial assessment was **5/10 for public readiness**. The scores below are the pre-remediation baseline, not a rating of the current build. They are expert inspection scores, not measured usability scores or an IEEE compliance certification.

| Area | Score | Reason |
| --- | ---: | --- |
| Visual consistency | 7/10 | IEEE colors, shared tokens, readable body text, and a coherent heading/body stack. Form controls and the gallery still depart from the system. |
| Navigation and hierarchy | 5/10 | Most destinations exist; nine equally weighted links, repeated chrome, and a buried joining action make priorities unclear. |
| Mobile usability | 5/10 | Most pages reflow well. Small-screen breadcrumb overflow and a menu that exceeds short viewports remain. |
| Content relevance and trust | 3/10 | The local preview mixes a real roster with demo events, demo statistics, unverified awards, and incorrectly contextualized photos. |
| Participation and feedback | 4/10 | Guest registration and contact validation exist. Membership, registration states, newsletter confirmation, and account access need clarification. |
| Accessibility | 4/10 | Semantic structure and many labels exist, but the gallery cannot be opened by keyboard, its modal leaks focus, and feedback lacks announcements. |
| Officer maintainability | 6/10 | Event/post/team editing and scheduled announcements exist. Several public claims and contact details still require code changes. |

These scores should improve through correctness and task clarity before another broad visual redesign.

## Remediation and retest — 6 October 2026

The critical public-facing issues below were addressed in the local application and checked again against the refreshed Docker preview. This was not deployed to the public production host.

| Finding | Remediation and current state |
| --- | --- |
| Unverified statistics and awards | Removed the homepage count strip and hardcoded award claims. The archived metrics section is excluded from public rendering and officer editing because it has no source, definition, or review-date fields. |
| Seed/demo content | Kept all 6 sample events and 5 sample articles in the preview database, changed their status to draft, and changed the seed defaults so future installs do not publish them. No records were deleted. |
| Event gallery imagery | Removed officer portraits from public event-gallery use and blocked team-photo paths from event galleries. The event editor now asks officers for real event photographs. |
| Newsletter | Removed the client-only signup/false confirmation. The blog now explains that subscriptions are unavailable and links visitors to branch contact. |
| Event registration | Nepal time and hybrid/in-person wording are corrected; closed/full/started events do not promise walk-in access. Registration is checked again on the server, guest duplicates are case-insensitive, and capacity checks serialize concurrent requests. |
| Public forms and navigation | Contact/registration feedback uses truthful saved/error states with live announcements. The mobile menu scrolls within short viewports, exposes its state, closes with Escape, and returns focus to its trigger. |
| Mobile footer | Reflowed branch links into two columns, separated the campus telephone label from its number, shortened mobile vertical spacing, and removed legal-link dividers on wrapped phone rows. IEEE-wide social links are now labelled separately from branch social links. |
| Gallery keyboard access | Gallery photos have captions and accessible controls; the lightbox supports keyboard movement, Escape, focus management, and focus restoration. |
| Search and discovery | Search includes public guide pages, reports request failures separately from zero results, paginates, and does not expose registered users without directory consent. Footer links and cache invalidation were aligned. |
| Metadata and affiliation | Added an Open Graph image, sitemap, and robots rules; removed duplicate title suffixes; corrected IEEE Region/Section wording and repeated branch-code text. |
| Remaining officer/content work | Achievements still need an evidence-backed CMS model. Approved, dated metrics need source/review fields. Branch contact details still need officer confirmation; unverified branch social links were removed. The local preview has no published event/post/award records until officers approve real content. A real newsletter provider is required before signup can return. |

Retest: the public routes `/`, `/about`, `/events`, `/achievements`, `/gallery`, `/blog`, `/membership`, `/contact`, and `/search?q=membership` had no horizontal document overflow at 320 px or 390 px. The refreshed preview returned HTTP 200 for health, Events, Achievements, Gallery, and Search. The mobile menu opened and closed with Escape and returned focus to its trigger. Automated checks passed: 3 Vitest files / 15 tests and TypeScript typecheck. Real email delivery, successful contact/registration submissions, screen-reader use, contrast certification, and external production deployment were not tested.

## Inspection and limits

I inspected screenshots at desktop and phone sizes, page structure and computed styles, public route behavior, relevant source code, and read-only event data. I checked 11 principal routes at widths 320, 390, 768, and 1024 pixels: 44 responsive cases. I also inspected desktop pages at 1440 × 900, content details, registration, search, login, and the Code of Conduct. Safari on an iPhone simulator was opened and its homepage and menu inspected.

Interaction checks included opening the mobile menu and pressing Escape, scrolling a short-screen menu, gallery arrow keys/Escape/Tab, searching for Quantum, Chair, and Membership, combined event filters, a team section jump, and invalid contact and registration submissions.

The newsletter confirmation was exercised with a reserved example.invalid address after inspecting its client-only implementation. Valid contact or event submissions were not made. Email delivery, account recovery, attendance workflows, slow-network performance, and a complete screen-reader/contrast audit remain unverified.

A few preview clicks initially failed at the automation layer; successful checks used corrected CSS targets. Those tool errors are not treated as website defects. Initial scroll-reveal fades and temporary duplicated content during streaming were also excluded from static accessibility findings.

The current IEEE Brand Experience pages returned access errors. Brand judgments therefore use the repository's supplied IEEE rules, accessible official IEEE student resources, and the observed UI. The older official visual-identity PDF is supplementary evidence, not a replacement for current requirements.

## What is already useful

- The white, IEEE Navy, IEEE Blue, and Cyan roles give the site an appropriate institutional identity. Figtree body and Montserrat headings follow the repository's current stack.
- Most narrative text now follows the larger shared scale. Raising every heading further would not address the remaining issues.
- Homepage event listings, public event filters, contact, membership guidance, a term-labelled roster, and an event archive are appropriate club features.
- Guest registration avoids requiring an account just to attend an activity.
- Contact validation returns field-specific messages and associates them using aria-invalid and aria-describedby.
- Membership copy avoids quoting an unmaintained universal price and qualifies access to IEEE Xplore.
- Homepage section visibility and notice/banner scheduling already exist, including annual recurrence using Nepal dates.
- Gallery ArrowLeft, ArrowRight, and Escape work after opening it with a pointer.
- The 390, 768, and 1024 pixel sweeps found no page-level horizontal overflow on the 11 routes checked.

## Findings to address before public publication

**1. Replace or hide unverified content. Priority: highest.**

The seed script explicitly describes its content as rich mock data. The local homepage displays 140+ active members, 48+ events, 8 awards, and 5+ years. These values have no visible period, definition, or evidence. The achievements page contains eight hardcoded award claims without recipient details or source links. Lack of evidence is not proof that an award did not happen; the claims need officer confirmation.

The Robotics Challenge title says 2025 while its displayed event date is 6 May 2026. Event images also retain earlier, more elaborate titles and promises than the rewritten event copy.

How to improve: publish only verified records. Give each impact figure a term/date and definition; derive it from suitable records or store an approved value with its source and review date. Store awards in the CMS with date, recipient/team, awarding body, and evidence. Use honest empty states when there is no approved content.

Sources: [seed data](../../scripts/seed.ts), [homepage](../../app/%28public%29/page.tsx), [achievements](../../app/%28public%29/achievements/page.tsx).

**2. Correct the gallery's photo context. Priority: highest.**

The gallery presents member portraits from the team asset directory as photos of an ESP32 workshop, a robotics competition, and a Git session. A portrait is useful on the roster; the same portrait does not substantiate those events. The lightbox reinforces the mismatch with “Event Photo Documentation”.

How to improve: remove these event associations, upload actual activity photographs with permission, and provide meaningful captions. Organize photos into event albums with a date and a link to the event report. Show essential captions on touch screens instead of exposing them only on hover.

![Desktop gallery using portraits as event documentation](assets/public-ui-2026-10-06/gallery-desktop.png)

![Lightbox caption does not describe the photograph](assets/public-ui-2026-10-06/gallery-lightbox.png)

**3. Stop claiming a newsletter subscription is confirmed when nothing is saved. Priority: highest.**

The blog renders a newsletter form even though enableNewsletter is false. Its handler only toggles local React state. The browser displayed “Subscription confirmed” and promised the next newsletter without a signup request. Reloading cannot retain that subscription.

How to improve: honor the feature flag and hide the form until a real subscription service exists. When enabled, persist an actual consented subscription, provide accurate pending/error/success states, and support unsubscribe. A genuine branch social-channel link is a simpler interim option.

Source: [newsletter form](../../app/%28public%29/blog/newsletter-form.tsx), [blog page](../../app/%28public%29/blog/page.tsx), [feature configuration](../../config/club.config.ts).

![Client-only newsletter confirmation](assets/public-ui-2026-10-06/newsletter-confirmation.png)

**4. Fix event time zones and replace blanket registration claims. Priority: highest.**

The preparation event displays 07:29 AM with an NPT label. Its stored timestamp corresponds to approximately 13:14 in Asia/Kathmandu. The server formats the time using its default zone and appends NPT. This is a real difference of 5 hours 45 minutes, independent of whether the sample event will be published.

The detail and registration pages hardcode free eligibility for all NCIT students and IEEE members, instant email delivery, and an immediate confirmation badge. Those statements are not per-event data. The confirmation email function contains only a brief acknowledgement, not the event schedule/details. Delivery failures are ignored while the UI still tells the user to check their email.

The detail page also equates registrationOpen=false for a future event with “Registration Not Required” and walk-in access. Closed registration and an open walk-in event are different states.

How to improve: explicitly format all public event dates/times in Asia/Kathmandu; retain UTC for calendar links. Add event-level fee/eligibility, registration deadline, mode (in-person/online/hybrid), and registration status. Render accurate closed/full/cancelled/walk-in states. Give a durable on-screen reference and event summary after a saved registration; report email delivery separately.

Source: [event detail](../../app/%28public%29/events/%5Bslug%5D/page.tsx), [registration page](../../app/%28public%29/events/%5Bslug%5D/register/page.tsx), [registration action](../../lib/actions/registration.ts), [email content](../../lib/email.ts).

Code inspection also found no event-date guard in the registration action, no guest-email deduplication, and a count-then-insert capacity check that is not atomic. These were not exercised with valid registrations. They should be resolved before depending on the flow for real attendance.

**5. Restore visible, comfortable form controls. Priority: high.**

The contact, registration, and login forms display text inputs without visible borders or padding. The contact input itself measured about 26 pixels tall; its wrapper was 32 pixels. Labels measured 14 pixels despite the repository's 15-pixel floor. Contact placeholder text measured approximately 3.10:1 against white, below the preferred AA normal-text contrast.

How to improve: repair the Astryx/Tailwind styling boundary, or use the shared field recipes for these public forms. Give controls visible outlines/surfaces, 44–48 pixel touch heights, labels at the shared scale, and clear keyboard focus. Preserve the existing labelled field errors. Add an announced error summary and focus the first invalid field. Registration currently provides only a generic name/email error.

Sources: [Input](../../components/ui/input.tsx), [Textarea](../../components/ui/textarea.tsx), [theme bridge](../../styles/ieee-theme.css), [contact form](../../app/%28public%29/contact/contact-form.tsx).

![Contact form with weak field boundaries](assets/public-ui-2026-10-06/contact-fields-mobile.png)

**6. Correct short-screen navigation and narrow-screen overflow. Priority: high.**

At 320 × 568, the open mobile header/menu is approximately 736 pixels tall. After scrolling the page by 600 pixels, it remains pinned at the top and Sign In stays around y=659–708, outside the viewport. Escape does not close the menu. The toggle lacks aria-expanded and aria-controls. Search and menu targets are 36 × 36 pixels.

The event breadcrumb produces a document width of 346 pixels on a 320-pixel viewport: 26 pixels of horizontal overflow.

How to improve: bound the menu to the available viewport and allow its content to scroll. Support Escape and state announcements, close it predictably on navigation, and use larger touch targets. Let the breadcrumb title shrink/wrap or omit the last segment on narrow screens; retain the full H1.

Sources: [header](../../components/layouts/header.tsx), [event breadcrumb](../../app/%28public%29/events/%5Bslug%5D/page.tsx).

![Short-screen menu cuts off lower destinations](assets/public-ui-2026-10-06/menu-short-screen.png)

![Event breadcrumb overflows at 320 pixels](assets/public-ui-2026-10-06/event-overflow-320.png)

**7. Make the gallery operable with a keyboard. Priority: high.**

Clickable thumbnails are div elements with no keyboard focus or button semantics. The lightbox lacks a dialog role and accessible labels for previous/next. Focus stays outside when it opens, and four Tab presses can move focus to the footer while the lightbox is still visible. Escape closes it, but focus is not restored to a triggering control.

How to improve: make thumbnails buttons and use an accessible modal primitive with initial focus, a focus trap, labelled controls, inert background content, and focus restoration. Label both filters. These requirements are described by the [W3C modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

Source: [gallery client](../../app/%28public%29/gallery/gallery-client.tsx).

## Structural and information improvements

| Surface | Current problem | Recommended change |
| --- | --- | --- |
| Homepage | Large text-only hero, empty desktop right side, repeated branch codes and generic summaries. Real activity is below the first viewport. | Pair a concise introduction with an authentic branch photo and caption. Bring the nearest confirmed event or important notice into the opening view. Offer “Attend an event” and “Get involved”. |
| Membership | The external membership action begins around y=2929 on a 390-pixel phone, after benefits and instructions. Local participation and paid IEEE membership are not clearly separated. | Explain who can participate, whether paid membership is needed for each activity, how to volunteer, and how IEEE membership differs. Put the relevant action near the introduction, then show a short application guide and eligibility/payment help. |
| Events | Upcoming entries sort furthest-first; changing the date filter loses the category filter. Listings give no time, fee, or skill level. | Sort future events nearest-first and past events newest-first. Preserve independent filters, offer reset, and show enough information to decide whether to attend. |
| Event detail | Huge artwork and a short generic overview; hybrid venue is labelled in-person. The action sidebar does not remain useful while scrolling in the inspected layout. | Show an event facts summary first, then learning outcomes, agenda, audience/prerequisites, facilitator, cost, deadline, and contact. Consider a compact phone registration action if it does not obscure content. |
| About | Vision, mission, objectives, and activity pillars repeat broad ideas. “Regional Section” inaccurately labels Region 10. | Add a verified branch history, establishment date, college support, and actual programs. Use “IEEE Region” and “IEEE Section” as separate affiliation labels. |
| Team | Real names/photos help, but many portraits have inconsistent crops. Term freshness needs confirmation. Jump headings are partly covered by the sticky desktop header. | Confirm the term, distinguish current/past teams, use consistent face framing, show officer responsibilities/contact routes, and make anchor offsets match the header. |
| Articles | Short generic tutorials appear as “Technical Publications” and “Research & Technical Series”, all attributed to Branch Admin/admin. | Use real bylines and “Student articles”, “Project write-ups”, or “Event reports” as appropriate. Include sources, repositories, code, outcomes, and a technical review when warranted. Avoid suggesting IEEE peer-reviewed publication status. |
| Gallery | Centred heading and rounded filter cards depart from the newer page system. Captions are hidden until hover. | Use the shared intro and labelled filters, consistent spacing, genuine albums, and captions available on mobile. |
| Achievements | Unverified claims have no evidence or maintenance interface. | Add evidence-backed records in the CMS, or include a smaller verified recognition section within the branch story. |
| Contact | Campus email/phone/social addresses are configured in code; ownership and validity are not verified by this audit. | Confirm actual branch contacts and social URLs, distinguish branch contact from college switchboard, offer tap-to-call, explain message handling, and allow officer updates. |
| Login | Registration says “college account”, but authentication uses local credentials, not NCIT SSO. Login gives no account provisioning or recovery help. | Explain who has a branch portal account and how to get/reset access. Preserve the intended event return URL when signing in. Label an officer-only portal accordingly if students do not need accounts. |
| Search | “Membership” is a suggested search yet returns no result for the existing membership page. “View profile” links to the top of the whole roster. Failures are converted to empty results. | Index key public pages, deep-link to the right person/section, distinguish request failure from no matches, and add pagination/accurate counts as content grows. |
| Footer | Home has 5 branch/resource links; Membership has 11 with different labels. | Use one CMS navigation source and invalidate shared layout caches consistently. The route pattern and fallback code suggest build-time/static fallback differences; that mechanism is an inference. |
| Sharing/discovery | The configured /og-image.jpg returns 404. Detail titles repeat the brand suffix. /sitemap.xml and /robots.txt also return 404. | Supply a real sharing image, use the title template once, add canonical/event metadata and a sitemap. A missing robots file alone does not prohibit indexing. |

A student branch site should reliably answer these questions before adding more features:

1. What is IEEE NCIT, and which students can take part?
2. What can I attend next, when, where, and at what cost?
3. What should I know or bring, and whom do I ask for help?
4. Can I volunteer or propose a project without already being a paid IEEE member?
5. How do I join IEEE, associate with the branch, pay/renew, and get local help?
6. Who is responsible for the branch this term?
7. What has the branch actually completed, and where can I see the work?

Official IEEE student resources describe branch value in terms of technical activities, local connections, professional development, and leadership. The public site should make those opportunities concrete. See [IEEE Student Branches](https://students.ieee.org/membership-benefits/ieee-benefits/student-branches/) and [forming a branch](https://students.ieee.org/student-branches/form-an-ieee-student-branch/).

## Suggested public structure

Keep the IEEE utility and identity elements, but give the branch navigation a clearer hierarchy:

**Events · Get involved · Projects & updates · Our branch · Contact**

“Our branch” can contain About, Team, and verified Recognition. Event albums can live with event reports. The portal can remain an explicitly labelled utility action.

Suggested homepage sequence:

1. A short branch introduction, real campus/activity photograph, and one primary participation action.
2. An active notice or seasonal campaign when one is relevant.
3. The nearest confirmed events with practical attendance information.
4. Two or three genuine project/event outcomes with images and links.
5. Local participation and paid IEEE membership paths.
6. A modest, dated impact summary backed by approved records.
7. Branch contacts and IEEE footer elements.

Use simple rows, photographs, captions, and article layouts where they suit the information. Charts are useful only when the data supports a meaningful comparison. Members, events, and awards are different units and should not become slices of one pie chart.

![Current desktop opening view](assets/public-ui-2026-10-06/home-desktop.png)

![Current phone opening view](assets/public-ui-2026-10-06/home-mobile.png)

## IEEE fit and design-system follow-through

The color direction and heading/body split are suitable. Preserve the shipped font stack for this task; the requested consistency does not require a new font migration. Keep white/blue/navy/cyan as the site roles. Reserve extra status colors for real success, warning, and error states; an in-person badge does not need a warning color.

The separate desktop IEEE Master Brand is only 81 pixels wide and hidden below the desktop breakpoint. Review the approved responsive logo treatment and minimum clear-space/size against the current guidance. The [older IEEE visual identity guide](https://ewh.ieee.org/r7/hamilton/y2015/ieee_visual_guidelines.pdf) specifies a 100-pixel web minimum, so the current implementation deserves a brand check. This audit does not certify current IEEE compliance.

The central type/color tokens are useful, but the live forms demonstrate that a token-file contract does not cover all rendered components. Continue the requested design-token tests; supplement them with narrowly scoped rendered checks for actual labels/fields, 320-pixel overflow, menu reachability, gallery keyboard use, event Nepal times, and truthful success states.

W3C guidance supports [announced and actionable form feedback](https://www.w3.org/WAI/tutorials/forms/notifications/) and [AA contrast for normal text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Body size alone is not an accessibility certificate.

## CMS improvements to support officers

Keep the existing show/hide switches and always/one-time/annual banner schedules. Add a public preview, the next occurrence and expiry in Nepal time, and a concise status for each campaign. Annual Gregorian dates work for fixed occasions such as IEEE Day; festivals whose Gregorian dates change should use explicit dates for each occurrence.

Extend public content maintenance for:

- Approved achievements with evidence and recipients.
- Dated/defined impact figures.
- Branch contact details and verified social links.
- Per-event fees, eligibility, deadline, mode, schedule, and registration state.
- Project reports with contributors, outcomes, and repository/demo links.
- Current committee term, responsibilities, and handover/archive.

The public homepage currently renders section types in a fixed sequence despite querying displayOrder. The current admin does not expose a section reorder control, so this is an implementation limitation rather than a broken visible promise. If reordering is offered later, connect it to actual rendering.

Prefer a named content owner, review date, and expiry for time-sensitive information. An annual roster/content review helps officers hand the site over without stale contacts and campaigns.

## Ordered implementation plan

**First: correctness and core interactions.** Verify/hide demo claims and incorrect photo associations. Hide or integrate the newsletter. Correct Nepal times, event states, and confirmation promises. Repair fields, menu scrolling/Escape, narrow breadcrumbs, and gallery keyboard behavior.

**Second: student participation and authentic presentation.** Move membership actions upward, separate local involvement from paid IEEE membership, add event attendance facts, publish real activity/project reports, and reduce repetitive page introductions/chrome.

**Third: maintenance and discovery.** Make achievements/contact/event facts editable, unify public navigation, add campaign preview/review ownership, fix sharing metadata, and optimize photos.

Team portrait source files are roughly 190–390 KiB for many individual images. Use responsive image delivery and stable aspect ratios, particularly where portraits are shown as small thumbnails. No slow-network benchmark was run, so this is an optimization opportunity rather than a measured performance failure.

The objective is a site that a first-year student can understand and act on, and that next year's officers can keep accurate. The present page inventory is broad enough; reliability, useful local detail, and participation pathways are the missing pieces.
