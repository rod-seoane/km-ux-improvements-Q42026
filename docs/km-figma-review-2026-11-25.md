# KM prototype Figma and full-flow review — 25 November 2026

Reviewed all nine updated pages against the supplied Figma designs and their additional states. All fixes are local to the prototype and the shared editor's opt-in article layout. Existing uncommitted work was preserved; nothing was committed or pushed.

## Fixes

- **Navigation:** Articles now uses `/km-prototype.html/articles`, so Knowledge Bases and Sync Activity no longer also highlight Articles. The original prototype entry redirects to Articles while preserving its query and hash. Shared production navigation matching was left unchanged.
- **Knowledge Base return context:** Back to Knowledge Bases restores the last List/Card view, search, filters and sorting, including after changing workspace tabs or review period.
- **Knowledge Base sorting:** List and Card now use the same TanStack sorting engine and column accessors. This removes differences for mixed-case and numeric names, and retains matching order for every sortable column in both directions.
- **Article presentation:** Filter rows show the shared All/applied summaries and Sliders control. Table sync chips use the compact presentation. The details sidebar includes the summary-date/source-version and delete icons from the design.
- **Narrow editor layout:** The article editor toolbar scrolls horizontally instead of wrapping over the writing pane. Footer actions wrap within their own pane instead of overlapping the details sidebar. Existing non-article editor callers keep their default layout.

## Page coverage

| Page | Figma node | Reviewed and exercised |
| --- | --- | --- |
| Articles List | `5040:141652`, no selection `5084:25766` | Filters, overview, compact rows, sorting, empty results, bulk bar hidden/shown, selection recovery and Load more |
| Articles Card | `5127:285157`, card `5084:20155` | Card layout, selection/hover, tag wrapping, List/Card selection and ordering, bulk actions |
| Create Article | `5092:268308`, unlink `5089:261533` | Blank editor, templates, required fields, scoped KB, tags, association/unlink, discard and unsaved-navigation guard |
| PDF Article | `5089:263171`, upload `5089:261304`, replacement `5089:261265` | Preview controls, real PDF download/re-upload, invalid-file recovery, stored history/comparison, binary recovery and reader restrictions |
| TXT Article | `5092:267738`, summary states `5092:269306`, request details `5089:261514` | Markdown/live preview, toolbar and split controls, 499/500-character summary boundary, summary version independence, history, request metadata and scheduling |
| Knowledge Bases List | `5094:272198` | Global overview, tag/status filters, table sorting, creation, load-failure retry, empty and reader states |
| Knowledge Bases Card | `5094:273948`, card `5094:273626` | Shared metrics/filters/status, cards, status popovers, inventory dates, consistent sorting and workspace return |
| Knowledge Base Overview | `5106:278567` | Calendar windows, metrics/chart, priority collapse and scoped actions, inventory, sync review confirmation, empty/failure/reader states |
| Sync Activity | `5098:274830` | Global summary, feed filters, sorting, expansion/deep links, failure details, confirmed retry, request decisions and scoped history |

Version History and Compare Versions were also checked against image references `5092:268301` and `5092:268302`. The history does not invent a last-synced article revision where that metadata is unavailable.

## End-to-end journeys

1. Filtered KB cards → workspace → scoped Articles → create article → add tags and unlink association → save → generate summary → save a second version → inspect history and comparison → submit a change for approval → approve in scoped history → return to the original filtered KB cards.
2. Sync Activity → filter a KB → expand its failure → confirm retry → observe a new successful job while retaining the original failed record and unchanged pending requests.
3. Scoped bulk upload with duplicate filenames and an invalid file → item-level results → return to the same annual workspace → preserve selection across List/Card → cancel deletion → confirm deletion of one item while retaining the other.
4. Open the agent-test drawer from the remaining article → send a simulated conversation → change agent → close without losing the article search or workspace context.
5. Scheduled and approval-gated article creation, explicit future scheduling, failed-item selection/recovery, reader restrictions and unsaved-edit cancellation were checked in the page-specific regressions.

## Validation

- **92 tests passed across 20 files**, covering KM plus shared FilterPanel, TableFilter and change-request fields.
- TypeScript, targeted ESLint, whitespace checks and the prototype production build passed.
- All nine pages were captured at **1728, 1280 and 960px** widths. The final 27-page audit found no page/main horizontal overflow, clipped form fields or browser errors.
- Separate geometry checks confirmed that the narrow toolbar stays above editor content, footer buttons stay inside their pane, and the split control remains keyboard accessible.
- All six KB sort columns were compared between List/Card in both directions using mixed-case and numeric names.
- Existing List/Card, Create, PDF, TXT, KB List/Card, Overview and Activity browser checks passed after the fixes.

The existing large-bundle build warning remains. Counts, dates, statuses and telemetry reflect the prototype's data rather than static Figma samples. Query telemetry and operational outcomes are simulated; this review does not validate Amazon Connect, AI retrieval or production backend behavior. The KB overview remains the same five tiles in List/Card, as previously requested.

Review screenshots, browser scripts and logs are under ignored `.scratchpad/`: `review-*-1728.png`, `review-*-1280.png`, `review-*-960.png`, `km-page-audit.json`, `check-km-full-flow.cjs`, `check-km-review-regressions.cjs`, `check-km-editor-geometry.cjs` and `check-km-upload-delete-tester.cjs`.

Localhost: <http://127.0.0.1:5185/km-prototype.html>.

### Create Article refinements

Matched Details/Content to Figma H3 (20px/28px) and semantic h3 elements. Reused the article content workspace for the new-article Upload tab, with the dashed full-width drop area, cloud icon, accepted-file transition, uploaded-file removal and blank-editor reset. New articles hide the active-version selector and disable history/compare until saved. The tag search uses a neutral idle border. Change Request Details now uses the shared description, criticality and date/time fields with the reference spacing and divider, retaining scheduled/approval behavior. The separate Upload Files dialog was left unchanged.

Validation: isolated Create Article browser checks covered headings, upload/removal, blank reset, metadata fields, tags, templates, editor controls, discard, unsaved navigation, responsive widths and approval/scheduled creation. Prototype tests, lint, typecheck and build passed; the existing large-bundle warning remains.

### Edit Article refinements

Removed the formatting toolbar's forced horizontal scroll container; controls now wrap within the available width while the editor and footer retain their layout. Version History applies the same neutral zebra striping as shared tables. The deletion dialog explains removal of the article and saved versions, retention of the associated contact flow, and the timing/undo impact for Immediate, Approval and Scheduled modes. Confirmation labels match each mode.

Validation: 59 prototype tests passed. Browser checks covered toolbar dimensions at 1728/1280/960px, alternating history backgrounds, deletion impact text and cancellation; the existing narrow-editor keyboard/layout check passed.

### Edit Article title actions

Matched the page-title controls in Figma node 5089:263172: Test Agent followed by Download Article, with 32px outlined secondary buttons, white fill, matching Phosphor icons and 12px spacing. Existing articles expose the tester drawer and download action through the shared page-title action area; Create Article does not show these controls. The bundled PDF example downloads its generated PDF; missing original binary files retain the disabled download state.

Validation: browser checks passed for TXT/PDF downloads, tester open/close, action placement, 1728/1280/960px widths and Create state. All 59 prototype tests, lint, typecheck and build passed; the existing bundle-size warning remains.

### KB Workspace typography, priorities and date ranges

Updated the review/date banner title, descriptions and Time range label to 12px. Replaced the cadence dropdown with the shared Analytics DateRangePicker: two calendar months, dashboard presets, Update and Clear Filter. Applied ranges persist in the URL and drive query analytics and synchronization review; review cadence remains a Settings preference and the default/reset reporting window. Calendar dates are normalized to UTC day boundaries for reporting while displayed as the selected local calendar days. Empty future periods return empty sample telemetry. The picker now initially opens on the selected range's starting month.

Priorities follow Figma node 5106:279308 with white rows, pale panel background, a neutral header, muted description text and softer green actions for the no-awaiting-requests state. Navigation remains scoped to the KB.

Validation: 64 prototype/calendar tests passed; browser checks covered 12px typography, two-month calendars, preset application, Europe/Madrid date boundaries, reload persistence, reset, and 1280/960px layouts. Lint, typecheck and build passed with the existing bundle-size warning.

## Final regression review after calendar and drawer updates

Reviewed all nine KM page types at 1728, 1280 and 960px: Articles List/Card, Create Article, PDF/TXT Article, Knowledge Bases List/Card, KB Workspace and Sync Activity. All 27 layout audits passed without page overflow, clipped fields or browser errors. Visually inspected each page type against the supplied design references and subsequent requested refinements.

Fixed during this review:

- Custom calendar selection retained the prior range's start. The workspace now starts a fresh range on its first calendar-day click and completes it on the second; other picker consumers retain their existing behavior through an optional prop. Added a regression test.
- Ranges after the sample-data cutoff showed a reversed date label. These now show an ordered range and empty telemetry. Added a regression test for labels, queries and sync totals.
- The shared sheet overlay emitted a React ref warning. Forwarded its ref through to the underlying overlay.
- Closing Test Agent lost keyboard focus. Close/Escape now restore focus to the opening control while outside interactions keep their own focus. Unsaved edits and workspace range context remain intact.
- Reduced-motion preferences were overridden by state-specific drawer animation. The reduced-motion rule now takes precedence; normal opening/closing still slides from/to the right edge.
- Standardized reviewed article Details/Content headings to Figma H3 (20px), and corrected the AI Summary and Priorities titles to their 12px caption styles.

Validation:

- 192 tests passed across 26 KM/shared-component test files; lint, typecheck and prototype build passed. The existing bundle-size warning remains.
- All 26 browser-flow scripts passed, including List/Card selection and bulk recovery, create/edit/templates/tags/association, upload validation and duplicate handling, summary gating, PDF downloads/controls, history/compare, approval/scheduled requests, deletion, reader restrictions, KB filters/sorting/settings, review acknowledgement and sync failure/retry history.
- Additional combined journey passed: select custom dates in Europe/Madrid → scoped article → edit without saving → Test Agent conversation → close and restore focus → discard draft → return with selected range → empty Today range.
- Focused checks passed for calendar right-edge alignment at all three widths, presets, Clear Filter, cancellation, reload persistence, normal drawer animation, outside dismissal and reduced motion.

Evidence: `.scratchpad/km-final-browser-results.json`, `.scratchpad/km-page-audit.json`, `.scratchpad/km-final-review-*.log`, `.scratchpad/km-calendar-drawer-journey.log`, `.scratchpad/km-final-access.log`, and `review-*.png`. Browser checks used isolated contexts and did not modify the user's browser state.

This validates the local prototype. Query telemetry, agent responses and synchronization outcomes remain simulated; it does not validate live Amazon Connect or AI retrieval behavior.
