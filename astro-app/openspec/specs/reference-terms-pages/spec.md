# Reference terms pages

## Purpose

Provide searchable glossary and abbreviation references from DHIS2 as static Astro pages, while retaining the site's existing visual conventions.

## Requirements

### Requirement: Fetch reference data at build time

The Astro data module SHALL fetch glossary and abbreviation entries through the shared composition root and repository use cases at build time. The abbreviation repository SHALL fetch its category option set from DHIS2, retaining the option labels and sort order, and read the category title data elements from the DHIS2 Main Pages event. The generated pages SHALL not require runtime DHIS2 requests.

#### Scenario: DHIS2 content is available

- **WHEN** Astro builds the reference pages with valid DHIS2 data
- **THEN** the generated pages contain the fetched glossary entries and abbreviations
- **AND** abbreviation categories follow the option-set sort order

#### Scenario: Invalid or unavailable reference data

- **WHEN** a reference fetch fails, a required entry field is empty, or an abbreviation category is absent from the option set
- **THEN** the build fails instead of silently omitting the invalid entry

#### Scenario: Main Pages content is unavailable

- **WHEN** the Main Pages program is missing or returns no event
- **THEN** the build fails

### Requirement: Glossary supports finding and reading definitions

The `/glossary` page SHALL display terms alphabetically, with definitions shown in full when they are at most 150 characters and fit within two lines at the current column width. All other definitions SHALL initially be collapsed to a preview of up to 150 characters and at most two visible lines, with an ellipsis immediately followed by the blue Methods chevron. Each definition SHALL start with an upper-case letter, whatever the case of the stored content. Search SHALL match terms and definitions without regard to case or accents, and an initial-letter filter SHALL narrow the displayed terms. The bulk definition control SHALL be labeled “Expand” when any definition is collapsed and “Collapse” when all definitions are open.

#### Scenario: Search and letter filter are combined

- **WHEN** a user enters a search and selects an initial letter
- **THEN** only terms matching both filters are displayed
- **AND** the page indicates when no entries match

#### Scenario: Definition is expanded

- **WHEN** a user selects the title or anywhere in the preview of a collapsed glossary term
- **THEN** the entry displays its full title and definition
- **AND** selecting it again restores the preview

#### Scenario: Stored definition starts in lower case

- **WHEN** a glossary definition is stored starting with a lower-case letter
- **THEN** the page shows it starting with the same letter in upper case

### Requirement: Abbreviations are grouped by category

The `/abbreviations` page SHALL use DHIS2 option codes for group membership and option sort order for group placement. Each standard category SHALL use its configured title from the Main Pages event. If the title is missing or blank, or the category has no title data element, the heading SHALL use the option-set display name. Entries within each group SHALL be sorted alphabetically. Search SHALL match abbreviations and meanings without regard to case or accents and combine with the initial-letter filter.

#### Scenario: A category title is configured

- **WHEN** a category has a nonblank title on the Main Pages event
- **THEN** its heading uses that title

#### Scenario: A category title is not configured

- **WHEN** a category has no title data element or the title value is absent or blank
- **THEN** its heading uses the option-set display name

#### Scenario: Categories occupy separate columns

- **WHEN** DHIS2 provides a sort order for the standard category options
- **THEN** the desktop page displays them left to right, with one category per column and one list per category
- **AND** corresponding visible rows align across each set of desktop columns, including after filtering
- **AND** the General column is wider and the Languages column narrower than the other columns
- **AND** the groups stack in one column at 900px or less
- **AND** the page omits the category jump buttons

#### Scenario: A reader scrolls through a category

- **WHEN** a reader scrolls within a category
- **THEN** its heading stays at the top of the viewport until that category ends
- **AND** a focused abbreviation link scrolls into view if the heading would cover it

#### Scenario: Search narrows groups

- **WHEN** a user searches for an abbreviation or meaning
- **THEN** nonmatching entries are hidden and all category headings stay visible in order
- **AND** each category with no visible entries shows “No matches”

#### Scenario: Language abbreviations are scanned together

- **WHEN** the category with the `LANGUAGE` option code is displayed
- **THEN** the language codes and names appear in a single list with aligned names

#### Scenario: A category or entry fragment is opened

- **WHEN** a user opens a category or entry fragment
- **THEN** the browser navigates to the corresponding section or entry
- **AND** an active search is preserved if the target is visible
- **AND** filters are cleared if they hide the target

### Requirement: Reference pages remain usable without JavaScript

Entries and definitions SHALL be present in the generated HTML. Interactive filtering and bulk expansion SHALL enhance the static content when JavaScript is available. Each entry SHALL retain a unique fragment identifier. An abbreviation SHALL link to its fragment on the abbreviation itself. A glossary entry reached by its fragment SHALL open its definition when JavaScript is available.

#### Scenario: JavaScript is unavailable

- **WHEN** either page is opened without JavaScript
- **THEN** its entries and their meanings or expandable definitions remain accessible

#### Scenario: Glossary entry link is opened

- **WHEN** a user opens a glossary entry fragment with JavaScript enabled
- **THEN** the entry is revealed and its definition is expanded

#### Scenario: Term is followed as a link

- **WHEN** a user follows the link on an abbreviation
- **THEN** the browser navigates to that entry's fragment

### Requirement: Reference pages follow the approved presentation

The pages SHALL use the shared site layout and title banner, rounded search controls and buttons, and unshaded rows separated by lines. The search field SHALL sit on the bottom edge of the title banner, as on the Resources page. On each page, the search placeholder and entered text SHALL use the same font size as the entry content. The Glossary entry grid SHALL use three columns above 900px, two columns from 601px to 900px, and one column at widths of 600px or less. Glossary entries SHALL fill rows from left to right. Glossary titles, definitions, abbreviation category headings, abbreviation labels and meanings SHALL use the same compact text size as the filter buttons. Abbreviations SHALL be bold and blue and start on the same line as their meanings. Category headings SHALL be black. A–Z buttons SHALL have equal dimensions, with a compact initial-letter selector on mobile. Both pages SHALL show an enlarged floating back-to-top button and label after scrolling. Pages SHALL not display introductory copy or entry totals and subtotals.

#### Scenario: Reference page renders

- **WHEN** a reference page is displayed
- **THEN** it has a page title and its reference controls and entries
- **AND** it has no introductory paragraph or entry counts

#### Scenario: Search field is in the banner

- **WHEN** a reference page is displayed with JavaScript enabled
- **THEN** its search field is centred on the bottom edge of the title banner

#### Scenario: User scrolls down

- **WHEN** a user scrolls down either reference page
- **THEN** the floating back-to-top button appears
- **AND** following it returns the user to the top of the page

### Requirement: Reference pages are discoverable

The glossary and abbreviations pages SHALL use their shared route-specific SEO configuration and appear in the production sitemap.

#### Scenario: Reference page is built

- **WHEN** either reference page is generated
- **THEN** its title and description come from the shared SEO configuration
- **AND** its public URL appears in the sitemap

### Requirement: SPA reference links open the Astro pages

The SPA header, mobile footer and Methods page SHALL link to the glossary and abbreviations pages at the configured application base path. Links SHALL navigate in the same tab and allow the destination page to record its own page view.

#### Scenario: A reference link is followed from the SPA

- **WHEN** a user selects Glossary or Abbreviations in the SPA
- **THEN** the browser opens the corresponding Astro page under the configured base path
- **AND** no additional SPA page view is recorded for the destination


### Requirement: Reference controls and content align with Methods

On both pages, the right content inset SHALL align with the right edge of the About Us label in the full desktop navigation and with the visible hamburger icon whenever the hamburger menu is shown. Users SHALL reset the search by emptying the search input and reset the initial-letter filter by selecting All.
