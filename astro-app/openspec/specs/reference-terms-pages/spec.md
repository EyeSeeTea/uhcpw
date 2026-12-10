# Reference terms pages

## Purpose

For this release, the interactive reference pages are unpublished. The rendering requirements below apply when the pages are published again.

Provide searchable glossary and abbreviation references from DHIS2 as static Astro pages, while retaining the site's existing visual conventions.

## Requirements

### Requirement: Fetch reference data at build time

The Astro data module SHALL fetch glossary and abbreviation entries through the shared composition root and repository use cases at build time. The abbreviation repository SHALL fetch its category option set from DHIS2, retaining the option labels and sort order. The generated pages SHALL not require runtime DHIS2 requests.

#### Scenario: DHIS2 content is available

- **WHEN** Astro builds the reference pages with valid DHIS2 data
- **THEN** the generated pages contain the fetched glossary entries and abbreviations
- **AND** abbreviation categories follow the option-set sort order

#### Scenario: Invalid or unavailable reference data

- **WHEN** a reference fetch fails, a required entry field is empty, or an abbreviation category is absent from the option set
- **THEN** the build fails instead of silently omitting the invalid entry

### Requirement: Glossary supports finding and reading definitions

The `/glossary` page SHALL display terms alphabetically, with short definitions shown in full and longer definitions collapsed to a preview of up to 150 characters followed by an ellipsis. Each definition SHALL start with an upper-case letter, whatever the case of the stored content. Search SHALL match terms and definitions without regard to case or accents, and an initial-letter filter SHALL narrow the displayed terms. Users SHALL be able to clear active filters and expand or collapse all definitions using controls above the entries.

#### Scenario: Search and letter filter are combined

- **WHEN** a user enters a search and selects an initial letter
- **THEN** only terms matching both filters are displayed
- **AND** the page indicates when no entries match

#### Scenario: Definition is expanded

- **WHEN** a user selects the title or preview of a collapsed glossary term
- **THEN** the entry displays its full title and definition
- **AND** selecting it again restores the preview

#### Scenario: Stored definition starts in lower case

- **WHEN** a glossary definition is stored starting with a lower-case letter
- **THEN** the page shows it starting with the same letter in upper case

### Requirement: Abbreviations are grouped by category

The `/abbreviations` page SHALL display abbreviation meanings in groups named and ordered using DHIS2 category options. Entries within each group SHALL be sorted alphabetically. Search SHALL match abbreviations and meanings without regard to case or accents. An initial-letter filter SHALL narrow abbreviations across all categories and combine with search. Category links SHALL use readable, unique fragment identifiers.

#### Scenario: Search narrows groups

- **WHEN** a user searches for an abbreviation or meaning
- **THEN** nonmatching entries, groups with no matching entries, and their category links are hidden
- **AND** a clear-filters control is available while a search or letter filter is active

#### Scenario: Language abbreviations are scanned together

- **WHEN** a user opens the Language abbreviations section
- **THEN** the language codes and names appear in a single grid with aligned names
- **AND** the text size, row height and columns match the other abbreviation sections

#### Scenario: Category link is followed

- **WHEN** a user follows a category link
- **THEN** the browser navigates to the corresponding category section
- **AND** an active search is preserved if that section is visible
- **AND** filters are cleared if they hide the linked section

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

The pages SHALL use the shared site layout and title banner, rounded search controls and buttons, and unshaded rows separated by lines. The search field SHALL sit on the bottom edge of the title banner, as on the Resources page. The standard entry grid on both pages SHALL use three columns above 900px, two columns from 601px to 900px, and one column at widths of 600px or less. The Language abbreviations section uses the same grid. Entries SHALL fill rows from left to right. Glossary titles, definitions, abbreviation category headings, abbreviation labels and meanings SHALL use the same compact text size as the filter buttons. Abbreviations SHALL be bold and blue and start on the same line as their meanings. Category headings SHALL be blue. A–Z buttons SHALL have equal dimensions, with a compact initial-letter selector on mobile. The abbreviation category buttons SHALL remain visible while scrolling. Both pages SHALL show an enlarged floating back-to-top button and label after scrolling. Pages SHALL not display introductory copy or entry totals and subtotals.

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

### Requirement: Release serves reference PDFs

The Astro and SPA header, mobile footer, and Methods page SHALL open the corresponding PDF in a new tab. Links SHALL use the configured DHIS2 file URL when available and the original PDF fallback otherwise.

#### Scenario: The release is built

- **WHEN** the Astro release is built
- **THEN** the build omits the Glossary and Abbreviations HTML routes and Markdown companions
- **AND** the sitemap omits both HTML routes
- **AND** `llms.txt` lists the PDFs under Optional
