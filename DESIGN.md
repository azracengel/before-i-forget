
# Design Document — Before I Forget

## Design Vision

I want Before I Forget to feel like opening a personal family journal.

The design should feel warm, nostalgic, intimate, peaceful, and timeless rather than like a traditional productivity application.

## Brand

Name: Before I Forget

Tagline: Every life has a story worth remembering.

## Color Palette

- Warm ivory: #F8F4EB — main background
- Burgundy: #722F37 — primary buttons and headings
- Sage green: #B5BDA4 — decorative accents
- Dark brown: #382C26 — body text
- Paper white: #FFFDFA — cards and input backgrounds
- Warm gray: #78685D — secondary text
- Beige: #D8CDBD — borders and dividers

Error messages will use a readable dark red.

Success messages will use a readable dark green.

Color will not be the only way to communicate errors or success.

## Typography

Headings: Georgia, serif.

Body text: system sans-serif fonts.

Main headings should feel editorial and elegant.

Body text should be readable and comfortable.

Use a minimum body font size of 16px.

Use generous line spacing for memories and memoirs.

## Layout

The application will use a responsive single-page layout with clearly separated sections.

Desktop content will have a maximum width of 1100px.

The layout will use generous whitespace, subtle borders, and rounded cards.

## Navigation

The navigation will contain:

- Home
- My Family
- Interview
- Archive
- Memoirs

The navigation must remain usable on mobile devices.

## Home Section

The home section introduces the application.

It includes:

- Application name
- Tagline
- Short explanation
- Begin a Story button
- Family profile cards

The empty state invites the user to create their first family member profile.

## Family Profile Cards

Each card displays:

- The profile photograph, or the existing initials fallback when no photograph is available
- Family member name
- Relationship
- Number of saved memories
- Continue Interview or Start Interview button
- Edit and delete controls

Cards appear in a responsive grid.

## Guided Interview Section

The interview section displays:

- Selected family member
- Selected memory category
- Current question number
- Progress indicator
- One AI-generated question
- Written answer field
- Save and Continue button
- Skip Question button

The interview should feel calm and personal.

The answer field placeholder will say:

"Take your time. Every little detail matters."

After completing an interview, a View Saved Memories button provides a direct transition to the Memory Archive, filtered by the selected family member. The button follows the application's existing visual style.

## Memory Archive

Saved memories are displayed as individual cards.

Each card contains:

- Family member name
- Category
- Interview question
- Written answer
- Recording date
- An attachments area for the memory's photographs
- Edit button
- Delete button

Users can add multiple JPEG, PNG, or WebP photographs to a saved memory. Each attachment has a preview and individual replace, remove, and download actions. A profile photograph can be selected in the profile form and previewed before saving; editing allows it to be replaced or removed.

Photo controls use the existing paper-card styling, ivory background, burgundy actions, sage accents, and established typography. Use responsive image grids with bounded thumbnail dimensions and `object-fit: cover`; previews must not stretch the card or cause horizontal scrolling. Native file inputs remain labeled and keyboard accessible. Errors for unsupported type, files over 5 MiB, failed uploads, missing images, and storage problems appear beside the relevant control and are also announced to assistive technology.

Filters allow users to select a family member and memory category.

Long memories must wrap naturally.

## Memoir Section

Users select memories from one family member.

A Generate Memoir button sends the selected memories to the AI.

The generated memoir appears in a paper-style reading area with comfortable spacing.

The result is labeled as an AI-generated draft.

Users can edit the memoir before saving it.

Add a Download PDF button to the generated draft and each saved memoir. The PDF uses Before I Forget branding, the family member's name, their profile photograph when available, the complete memoir, photographs from the memoir's selected memories, and the closing line "Every life has a story worth remembering." Use an elegant serif face and burgundy accents consistent with the paper-style reading area.

Lay out the document for A4 pages with readable margins. Long text must continue onto additional pages instead of being clipped. Preserve every photograph's aspect ratio and scale it to fit the page; start a new page when the remaining space is insufficient. A memoir with no photographs still produces a complete PDF. PDF generation errors are announced near the relevant button without removing the memoir.

## Application States

### Empty State

Display a welcoming message explaining the purpose of the application and a clear action to create a profile.

### In-Use State

Display saved profiles, memories, interviews, and memoirs in organized cards.

### Invalid Input State

Display a clear message near the relevant input.

Keep previously entered information visible.

### Loading State

Display a visible loading indicator and a message explaining that AI is preparing questions or a memoir.

Disable the corresponding generation button.

### Error State

Display a readable error message and a retry button.

Preserve all existing saved information.

### Long Answer State

Allow long text to wrap naturally.

Do not use fixed-height containers that cut off memoirs.

Prevent horizontal scrolling.

## Responsive Design

On desktop:

- Display profile and memory cards in a grid.
- Keep reading areas at a comfortable width.

On mobile:

- Stack cards vertically.
- Make form fields full width.
- Keep navigation accessible.
- Use touch targets of at least 44px.
- Prevent horizontal scrolling.
- Let photo thumbnails wrap into a compact grid and keep each attachment action reachable with a 44px minimum touch target.
- Keep PDF download controls reachable on phones and laptops.

## Accessibility

- Use semantic HTML.
- Provide labels for every input.
- Maintain readable color contrast.
- Provide visible keyboard focus.
- Make buttons keyboard accessible.
- Announce loading, success, and error messages.
- Give photographs descriptive alternative text based on the family member or memory context, and provide accessible names for preview, replace, remove, and download controls.
- Do not communicate important information using color alone.

## Design Rules

- Keep the interface consistent across sections.
- Avoid unnecessary animations.
- Avoid excessive decoration.
- Use the same colors and typography throughout.
- Prioritize readability and functionality.
- Make the application feel respectful and personal.
