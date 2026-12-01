# Knowledge Management prototype — Figma refinement

Local checkout: `/Users/rodrigo.seoane/local-sites/pronetx/admin-console-km-prototype`.
Branch: `codex/km-research-prototype`. No commit or push has been requested.

Run `npm run prototype:km` and open http://127.0.0.1:5185/km-prototype.html.
Run `npm run prototype:km:build` for the isolated build. The normal app entry, service configuration, authentication and routes remain unchanged.

## Approved design references

All nodes are in [Knowledge Management — Phase 2](https://www.figma.com/design/QJU6GQyFjpurCmJ1vKvrb3/Knowledge-Management---Phase-2).

| Reference                  | Node        |
| -------------------------- | ----------- |
| Rearranged improvements    | 5062:378238 |
| KB index                   | 5038:141615 |
| Articles index             | 5040:141652 |
| Article details            | 5065:378928 |
| Grouped key:value selector | 5065:379104 |
| Sync Activity              | 4917:53296  |
| Upload modal states        | 5038:133721 |

The improvement list defines scope; the page references define visual patterns. The agreed operational KB workspace takes precedence over the earlier filtered-KB-page assumption. Screenshot-only references are rebuilt with native shared components; their surrounding editor chrome is excluded.

## Page implementation

| Area            | Shared production components and resulting behavior                                                                                                                                                                                                                                                                                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell           | SideNav, SideNavBrand, SideNavAccount, TopBar, BreadcrumbSlotProvider and PageLayout. Production green skin, 240px navigation, 52px utility bar, native typography and surfaces. Prototype scenarios live in a utility-bar popover.                                                                                                                                                       |
| Articles        | FilterPanel, TableFilter, DataTable and its sorting/selection. Search, KB/flow/format/sync/tag filters, metrics, table/card views, contextual creation/upload, partial-KB-load recovery, bulk add/remove tags and deletion. Per-item outcomes preserve failed selections. Search, view and filters survive opening an article and returning; table scrolling is retained for the library. |
| KB index        | Overview, search, sync/tag filters, article/storage counts, table/card views, contextual sync. Each KB opens a review workspace with query trends, capacity, review priorities and in-page Articles, Sync activity, Change requests and Settings tabs.                                                                                                                                                        |
| Article details | Production MarkdownContentEditor, ArticleContentPreview, form primitives and collapsible metadata panel. Explicit Save/Cancel, unsaved-change guard, flow association, key:value tags, summary source version/date, deliberate generation, exactly-two-version comparison and article deletion confirmation.                                                                              |
| Agent tester    | Preserved nonmodal side-panel interaction, agent/version selection, conversation reset and messages. Includes a clearly labeled sample source/revision preview. Reader scenario does not have QIC test permission.                                                                                                                                                                        |
| Upload          | Native Dialog, forms, DataTable and Progress. Empty, queued, uploading and complete states. Destination selection, drag/drop and browse, add/remove queue items, inline validation, large-batch warning, duplicate-name suffixes, partial results, cancellation that keeps completed files, and retry.                                                                                    |
| Sync Activity   | Compact KB overview and request/job history. KB/article requests, scheduled examples, approval/rejection, request payload details, filters, links, actual sample outcome counts and expandable errors. Sync action confirms direction, scope and overwrite implications first.                                                                                                            |

Shared components were extended backwards compatibly: TopBar accepts optional trailing controls and an environment-indicator visibility prop; TagPickerListView accepts an optional compact variant and value indicators. Existing callers keep their defaults.

## Local scenarios and boundaries

- Sample data only. There are no Connect, GRACL, QIC or other external requests.
- Roles, approval and scheduling are prototype scenarios, not authorization enforcement. Scheduling records an example future change; it does not automatically execute it.
- Browser metadata/content/activity storage uses `cxportal-km-prototype-v2`, because tags now have key:value structure. The old prototype's data is not overwritten. Reset sample data restores the current fixtures.
- Uploaded binary files remain in memory for this browser session. After refresh, original-file previews/downloads are unavailable. Seed PDF content is a placeholder. Uploaded binary revisions are retained in memory for the current session; after refresh, unavailable originals and extracted text have explicit fallback states.
- Accepted upload formats remain TXT, HTML, PDF and DOCX, up to 1 MB per file. A screenshot's proposed Markdown extension is not treated as an established backend capability.
- Duplicate titles receive a numeric suffix before the extension, following the upload reference. Batch uploads do not inherit KB tags.
- Capacity values are sample configuration. Pending approval requests are not treated as unsynced/indexed revisions.
- Sync simulates inbound reconciliation and records operation results. It does not approve changes, establish a publishing lifecycle, or prove AI readiness.
- Agent responses, source passages and revision previews are demonstrations. They do not prove a live agent used the current article. Summaries are sample excerpts of saved content.
- Empty KB deletion is immediate-only in this prototype; article and KB setting changes demonstrate approval/schedule outcomes. Creating a KB also follows the selected scenario.

The prior prototype source was preserved under `.scratchpad/km-before-refinement/` before refinement. The scratch directory is ignored by Git. Dependencies are reused through a node_modules symlink to the original admin-console-app installation.

## Verification

- TypeScript and targeted ESLint checks.
- Focused prototype and TopBar tests: tags, approval/scheduling, KB setting requests, deletion, duplicate naming, queue validation, retry, cancellation retaining completed files and existing header behavior.
- Browser journeys: table/card switching, tag selection, save/summary revision independence, two-version comparison, tester conversation, context preservation, upload queue/results, operational KB navigation, approval, unsaved navigation and deep-link refresh.
- Edge checks: partial KB load/retry, sync confirmation/failure details, upload retry, reader restrictions, separate tester permission, browser Back protection and no external requests.
- Screenshots reviewed at 1728 × 1117 against the supplied references. Final screenshots and local browser scripts are under ignored `.scratchpad/`.


## KB workspace redesign — 24 November 2026

The workspace now leads with query demand, answer rate, unanswered questions and response time, followed by actionable content gaps, review priorities, article/storage capacity and synchronization history. The native CxPortal components, typography and green theme are retained.

Articles remain primary objects. The workspace embeds the shared library scoped to the current KB, including filtering, sorting, editing, uploads and bulk actions. Query and answer-rate columns are illustrative. Article and upload journeys return to the KB context; the global library continues to work independently.

Quarterly, Every two months and Annual select calendar review windows through the fixed demonstration date, 24 November 2026. Query telemetry is generated sample data, explicitly labeled in the interface; synchronization and change-request counts come from the prototype's local activity records. Open change requests remain visible regardless of the selected review period.

Settings include review owner and cadence and follow the existing Immediate, Approval and Scheduled scenarios. A manual review acknowledgement is separate from synchronization and approvals; a newer sync run reopens the review. The cadence does not schedule reminders or automated sync jobs.

Validation: 28 prototype tests passed, TypeScript and targeted ESLint passed, and the isolated production build passed with the existing large-bundle warning. Browser checks covered scoped articles, period selection, sorting, article return context, upload return context, settings saves/approvals, change-request approval, review freshness, unsaved-change protection and responsive width without external requests.


## Articles List View — 25 November 2026

Reviewed against Figma Articles index `5040:141652` and no-selection state `5084:25766`, including the Dev Mode annotations. The page now uses the filter rail, scoped inventory/sync dashboard, article actions, search row and compact table from those references. The bulk toolbar is hidden with no selection and appears between search and the view switch when articles are selected.

Selection, search, filters and sorting survive opening an article and returning. Load more starts with 20 articles and sorts the full matching collection before revealing further rows. Failed bulk items retain their selections and individual error messages. KB tags are edited independently from article tags and respect the Immediate, Approval and Scheduled scenarios.

Inventory totals use the KB scope independently of search filters. Historical binary sizes are unavailable and explicitly described as recorded inventory. Sync Date uses the KB last successful sync; local saves and synchronization results do not establish AI retrieval availability.

Browser verification covered both selection states, article return context, table/card selection continuity, failed bulk recovery, sorted Load more, partial-KB retry, independent KB tags and responsive width. The isolated browser checks reported no page errors.


## Articles Card View — 25 November 2026

Implemented from Figma page `5127:285157`, card component `5084:20155` and page card instance `5127:286563`. Cards use the existing Surface, Checkbox, StateChip and TagChips primitives, with 12px padding, rounded corners, a checkbox/status header, title plus format/version/size, associated flow, article tags and modified date. Selected and hover backgrounds use the semantic primary tint. The grid responds to available content width and permits long titles and wrapping tags.

Cards share URL selection, filters, sorting, bulk actions and per-item results with List View. The bulk toolbar stays hidden without selection. Sorted Load more reveals 20 articles at a time in both views. Opening a card and returning preserves context and card scroll position. Card tags display article tags independently from KB tags.

Validation: all 28 prototype tests, targeted ESLint, TypeScript and production build passed; the existing bundle-size warning remains. Isolated browser checks passed for selection/clearing, table/card continuity, editor return, failed bulk recovery, sorted card Load more, responsive width, partial KB retry, independent KB tags and selected/hover backgrounds, with no page errors. Screenshots are in ignored `.scratchpad/articles-card-selected.png` and `.scratchpad/articles-card-unselected.png`. Localhost remains available on port 5185.


## Create Article — 25 November 2026

Implemented from Figma page `5092:268308` and unlink interaction `5089:261533`. Create Article now has the grouped name/KB fields, disabled summary generation with explanation, content action tabs, a blank split editor with Select Template and Start Blank, and the document details, contact-flow association and tags sidebar. The shared Markdown editor adds an opt-in starter with Phosphor toolbar controls, template insertion, scroll toggle, split preview and fullscreen; existing callers keep the default editor experience.

The contact-flow icon becomes an unlink action on hover or keyboard focus. Unlink clears only the draft association; saving follows Immediate, Approval or Scheduled handling. Global creation requires an explicit KB selection; creation from a KB keeps its existing scope fixed. Tags start empty and remain separate from KB tags. New articles show disabled Version History (0) and comparison controls, rather than the reference's illustrative stored versions. Unsaved drafts use Discard Changes rather than deleting a nonexistent stored article.

Validation: 28 prototype tests, targeted ESLint, TypeScript and the production build passed with the existing bundle warning. Browser checks covered blank state, required fields, immediate save, template insertion, editor toggles, tags, unlink, draft discard, unsaved navigation guard, fixed KB scope, panel toggle, responsive width, and new approval/scheduled requests with the chosen KB. Existing List/Card browser regressions also passed. Localhost remains on port 5185; reviewed screenshot: ignored `.scratchpad/create-article-blank.png`.


## PDF Article View — 25 November 2026

Implemented from Figma PDF page `5089:263171`, empty upload state `5089:261304`, uploaded-file/edit state `5089:261265`, and the image references for Version History (`5092:268301`) and Compare Versions (`5092:268302`). History and comparison use native shared tables and tokens, not embedded screenshots.

The PDF workspace includes a collapsible saved-content summary with regeneration/source metadata, four content tabs, stored-version selection, document metadata, contact-flow association/unlink, tags and delete action. Previous/next preserves list context. Upload supports browse/drop, validation, staged file removal and transition back to Edit Content; Save Changes follows the selected Immediate, Approval or Scheduled mode.

Open `/km-prototype.html/articles/pdf-example` to add the editable Incident Reporting Protocol sample to local prototype data. It includes two saved versions, a two-page preview with navigation/zoom/rotation/fit and a real generated PDF download/print source. PDF generation loads only when the sample needs it. Real uploaded PDFs use the browser's native PDF viewer. The example's preview text and generated PDF use the same sample document source.

Version snapshots now retain format, filename, size and author/change metadata when available. History does not fabricate a last-synced revision or unknown historical sizes/authors. Comparison marks added/removed stored-text lines with accurate counts and distinct version selectors. Extracted text for real uploaded binary PDFs is unavailable in this frontend-only prototype, so those comparisons explain the limitation and direct users to available session previews. Upload blobs and historical binary files remain session-only.


Validation: 36 prototype tests passed, including new version/diff, PDF controls, upload-transition and binary-fallback coverage. Targeted ESLint, TypeScript and production build passed with the existing large-bundle warning; PDF generation is a separate lazy-loaded chunk. Browser checks passed for PDF navigation/zoom/fit, summary collapse/regeneration, history/view/compare, TXT upload-to-editor, replacement removal, valid PDF download/re-upload/save, preserved versions, missing-file recovery, invalid PDF rejection, reader restrictions and responsive width. Create Article and List/Card browser regressions also passed. Review screenshots and scripts are under ignored `.scratchpad/pdf-*`; localhost remains available on port 5185.


## TXT Article View — 25 November 2026

Implemented from Figma TXT page `5092:267738`, AI Summary states `5092:269306` (its initial/eligible/collapsed/expanded child nodes) and expanded Change Request Details `5089:261514`. Open `/km-prototype.html/articles/txt-example` to add and review the Markdown campaign example in local prototype data.

TXT and PDF reuse ArticleContentWorkspace for content tabs, current/stored version selection, uploads, history and comparison. TXT uses the shared Markdown editor with live preview, Phosphor toolbar, scroll/split/fullscreen controls and matching typography. Stored older versions are read-only. Uploaded TXT content remains editable and saving retains edits made after upload.

The user confirmed a 500-character summary minimum. ArticleSummary counts saved content after trimming outer whitespace; short content, drafts, unsaved edits and unavailable binary text cannot trigger generation. The keyboard-accessible section-title tooltip explains the minimum, saved-version requirement and cost rationale. Initial, eligible, collapsed and expanded states are implemented. Generating/regenerating a sample summary updates its own date/source-version metadata without creating a document version.

The page reuses the production ChangeRequestFieldsSection, with backward-compatible options for a one-line description and disabled/read-only fields. Description, Normal/Urgent criticality and an optional local date/time persist to the prototype activity record. Past schedules are rejected. A chosen future date creates a scheduled request instead of applying the article; approval remains a separate step, and approval of a future-dated request leaves it scheduled. Automatic execution is not simulated. Activity details expose the saved description and criticality.

The Figma navigation annotation is implemented: Previous/Next navigates selected articles when selection exists, otherwise the filtered list. Returning to the library retains its context and selection. Review artifacts are in ignored `.scratchpad/txt-*`.


Validation: 44 tests passed across the prototype and shared change-request fields, including the 499/500-character boundary, summary states, version independence, uploads and approval scheduling. Targeted ESLint, TypeScript and production build passed; the existing bundle warning remains. Browser checks covered live preview and source-pane sizing, summary tooltip/collapse/regeneration, empty content validation, discard, stored versions/comparison, edits after TXT upload, selected-article navigation, saved change metadata, explicit scheduling and responsive width. PDF, Create Article and List/Card browser regressions also passed. Localhost remains active on port 5185.


## Knowledge Bases List View — 25 November 2026

Implemented from Figma `5094:272198` (horizontal-filter list variant). The page uses the Knowledge Management title/subtitle, a five-tile overview, Knowledge Bases count/actions, horizontal Search/Tags/Sync Status controls, table/card switch and the compact sortable table.

The overview reuses ArticleDashboard with a KB variant: KB slots used/remaining, article slots, recorded all-version storage/file count, locally saved changes and Needs attention with a Sync Activity link. These are organization totals independent of table filters. Historical storage now honors per-version formats and recorded binary sizes, while unknown sizes remain explicit.

Table rows include the KB name/description link, capacity and storage progress bars, expandable first-tag/+more summary, updated date and compact sync chip with last successful sync, pending requests and a failure-details link where applicable. The Figma column label “Type” is preserved over its article-capacity cells; the cell tooltip identifies the actual External/Managed KB kind. Unknown/no-attempt/never-synced states remain distinct from success. Synchronization does not establish AI retrieval readiness.

Search, tag/status filters and sorting use URL state, with safe handling of malformed tag queries. The horizontal filters add an opt-in All/applied summary to the shared TableFilter; existing rail callers keep their default. Article and KB tables now reuse TagSummary. New KB creation, organization sync confirmation, partial-KB retry, reader restrictions and existing workspace links remain functional. The Card View body is retained for its separate design pass.


Validation: 53 tests passed across the prototype and shared TableFilter. Targeted ESLint, TypeScript and the production build passed, with the existing bundle warning. Browser checks passed for global totals versus filtered rows, tag expansion, sync filtering/reset, safe malformed queries, URL sorting/view state, responsive width, sync confirmation/outcome/navigation, KB creation, failed-load retry, empty results and reader restrictions. Article List/Card regressions also passed after the shared dashboard/tag changes. The reviewed screenshot is ignored `.scratchpad/knowledge-bases-list.png`; localhost is available on port 5185.

Pre-existing shell detail noted during review: the Articles navigation item also highlights on KB routes because its root path is a prefix. This page update leaves the shared navigation behavior unchanged.

## Knowledge Bases Card View — 25 November 2026

Implemented from Figma page `5094:273948` and KB Card component `5094:273626`. Cards use the green KB title/workspace link, description, compact sync status, read-only blue tags, divider and inline storage/article count and updated-date footer. Hover and keyboard focus tint the card. Pending requests and failure-detail links remain visible where the prototype data warrants them. The status badge opens existing synchronization details, including last successful sync and latest attempt.

List and Card share the same overview, filters, current inventory and sync-status derivation. View changes preserve URL filters and sorting; Card View now applies the selected table ordering. The responsive grid uses three columns at wide content widths, two at intermediate widths and one on narrow layouts. Tags wrap without removal controls, matching the page reference; tag editing remains in the workspace. The Figma component contains removable-tag slots, but the page shows read-only tags.

The overview remains the same five tiles as the completed List View, per the user's consistency requirement. Updated uses the same latest article-modification date (or KB creation date when empty) as List View, rather than substituting the last-sync date shown in some page sample footers. Sample counts and genuine pending/failure states are retained.

Validation: 57 focused tests passed, including card inventory/date semantics, synchronization history, pending/failure links and sorting. Targeted lint, TypeScript and production build passed; the existing bundle-size warning remains. Browser checks passed for the three-column layout, hover, read-only tags, status history, shared global metrics, search/tag/status filtering, retained URL sorting across views, narrower layouts and workspace navigation. Existing KB List and Article List/Card selection/bulk-action checks passed. Review images are ignored `.scratchpad/knowledge-bases-cards.png` and `.scratchpad/knowledge-bases-cards-1280.png`. Localhost remains available on port 5185.

## Knowledge Base Overview — 25 November 2026

Implemented from Figma `5106:278567`, including its interaction annotations. The workspace uses the Knowledge Management page heading, Back to Knowledge Bases link, compact review-period banner and tab strip. The Overview combines usage analytics and the two inventory/synchronization cards inside one bordered section with a collapsible priorities sidebar.

The four usage tiles reuse ACGR's DataCard with an optional inline information control; existing callers retain their default behavior. The icons match the Figma Phosphor assets (ChatText, UploadSimple, SubtitlesSlash and PaperPlaneTilt). Keyboard-accessible tooltips define each metric and identify the telemetry as illustrative. The stacked chart retains answered/unanswered tooltips and uses the green/gold chart tokens. Current sample metrics are computed by the existing review model, rather than replacing them with static Figma labels.

Quarterly, Every two months and Annual update the calendar window and scoped query/sync data. Priorities navigate to the KB's Articles sorted by answer rate, Sync Activity, Change Requests or Settings. Request history remains independent of the chosen review period; the tab count includes all recorded requests, while the Open priority counts requests awaiting approval. Article review links retain their Overview return context. Storage and format counts use current KB articles and configured sample limits.

Mark period reviewed still requires confirmation and records only a manual acknowledgement. Cancel changes nothing; confirmation does not approve requests or create sync jobs. The review model invalidates acknowledgements when a newer run exists in that reporting window. The illustrative reporting snapshot remains 24 November 2026. Reader mode hides the acknowledgement action.

Validation: 62 focused tests passed, including the Overview's tooltips, priority collapse, scoped action sorting, period-independent request history, cancelled confirmation and empty states. TypeScript, targeted lint and production build passed with the existing bundle warning. Browser checks verified nonzero chart geometry/colors, metric tooltips, all three review windows, scoped links, review confirmation and data independence, article return context, reader restrictions, failure/open-request priorities, empty content/sync, back navigation and 1280/960px layouts without page overflow. Review screenshots are ignored `.scratchpad/kb-overview*.png`; localhost remains available on port 5185.

## Sync Activity — 25 November 2026

Implemented from Figma `5098:274830`. The page contains a compact sortable Activity by Knowledge Base table above Recent requests and sync jobs. Table rows reuse the List/Card sync-status derivation and show pending request counts, last successful sync and latest attempt. Dates keep full timestamps in their tooltips. The organization-wide table remains visible and independent of feed filters.

The recent feed uses the shared collapsible FilterPanel with the design's Sliders icon and a responsive 260px rail. Knowledge Bases, Activity and Status reuse RailFilter/TableFilter with All/applied summaries. RailFilter now accepts optional value/label options, keeping KB IDs in the URL without using display names as identifiers. Filters support multiple selections, clear/reset and existing single-value links. Organization jobs and unavailable/proposed KB history remain filterable when present. Feed records sort newest first, independent of summary-table sorting.

Activity cards use aligned status/name columns, actor/date/schedule metadata, success/failure counts and View/Hide details with matching carets. Expansion lives in the job URL parameter and survives reload. Failure details use the shared error AlertMessage with the warning triangle, Open Knowledge Base link, scoped Sync articles button and existing AI-readiness explanation. Retry retains confirmation, records a new result and preserves the original failure and pending requests. Requested content, description, criticality, approval/rejection and scheduled-state messaging remain functional. Reader mode retains details while hiding retry and decision actions.

Embedded workspace history keeps its fixed KB/kind and selected review window. Clearing filters retains that scope and workspace context. Open-request history remains independent of the review window.

Validation: 89 focused tests passed across the prototype, FilterPanel and TableFilter, including new coverage for multi-select filtering, global summary independence, URL expansion, scoped retry/history preservation, approval independence, reader access and embedded scope. TypeScript, targeted lint and production build passed; the existing bundle-size warning remains. Browser checks passed for summary widths/sorting, rail collapse, filters, reload/deep links, cancelled and successful retries, request rejection, reader access, empty/reset states and 1280/960px layouts without page overflow. Overview scoped navigation/return and existing Article List/Card selection/bulk-action and KB List checks also passed. Review images are ignored `.scratchpad/sync-activity.png` and `.scratchpad/sync-activity-1280.png`. Localhost remains active on port 5185.

## Cross-page Figma review and full-flow validation — 25 November 2026

Reviewed all nine updated KM pages and the supplied no-selection, upload, summary, request-details, history and comparison states. Fixed overlapping navigation ownership, retained KB List/Card return context, replaced separate card sorting with the shared table engine, aligned article filter summaries/status chips/detail icons and corrected narrow-editor toolbar/footer overlaps.

The full journey now covers scoped creation, tags/association, save/summary, stored versions/comparison, approval, workspace return, failed-sync retry, bulk uploads/deletion and the agent-test drawer. All 92 focused tests passed, along with lint, TypeScript and the production build. The 27-page browser audit at 1728/1280/960px found no horizontal page overflow, clipped fields or browser errors. The existing bundle warning remains. See [the detailed review](km-figma-review-2026-11-25.md) for the matrix, fixes and evidence. Earlier notes about overlapping Articles/KB navigation are superseded by this pass.

## Articles List refinements — 25 November 2026

Applied the per-page feedback. Stats cards now allow their content to determine a common minimum height instead of squeezing native progress elements to zero. Capacity bars retain a 2px height and native progress values, and the third card retains its 8px bottom padding. The view switch is 36px tall, matching the search field and single-line bulk banner.

Plain Articles table text uses sm-regular (12px/20px, weight 400), including title links, the KB subline and the Tags trigger. This interprets “all text cells” as including Tags; badges retain their chip typography. TagSummary exposes an opt-in body style, leaving KB table callers unchanged. Row-menu labels use caption-large (12px/20px, semibold), configured through an optional shared action-menu typography prop. The table-level View Sync Activity item now includes the matching CloudCheck icon, and Select loaded articles was removed.

Validation: rendered geometry checks passed for both progress bars, third-card padding, matching input/switch/bulk heights, text and menu typography, and table-menu items. Existing List/Card selection, bulk actions and recovery checks passed. All 182 focused prototype/table/filter tests passed; lint, TypeScript and build checks were run. Review screenshots are ignored `.scratchpad/articles-list-refined*.png`.
