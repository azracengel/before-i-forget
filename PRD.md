
# Product Requirements Document — Before I Forget

## Product Overview

Before I Forget is an AI-powered family memory archive that helps people discover, collect, and preserve the life stories of their loved ones.

Every life has a story worth remembering.

## Target User

I am building this application for myself, Azra Çengel, an international student from Turkey studying at Babson College.

I want to preserve the memories of my family members and learn more about their childhoods, dreams, traditions, and life experiences.

## Problem

People often want to learn more about their loved ones but do not know what questions to ask or how to preserve their answers.

Before I Forget encourages meaningful conversations and provides an organized space to preserve those memories.

## User Journey

1. The user opens the application.
2. The user creates a family member profile.
3. The user selects a family member and memory category.
4. The user chooses between 3, 5, or 10 personalized AI-generated interview questions.
5. The user answers one question at a time.
6. Each completed answer is saved in the memory archive.
7. The user can leave and resume the interview later.
8. The user can view, edit, delete, and filter saved memories.
9. The user selects memories to include in a life story.
10. The AI generates a first-person memoir.
11. The user reviews, edits, and saves the memoir.
12. The user can download the draft or saved memoir as a PDF.

## Core Features

### 1. Family Member Profiles

Users can create, edit, and delete multiple family member profiles.

Each profile contains:

- Name
- Relationship
- Optional background information
- Optional profile photograph

Users can add or replace a photograph while creating or editing a profile, or remove it. Profile photographs appear on the corresponding family member card.

### 2. Guided AI Interviews

Users select a family member and a memory category.

Available categories:

- Childhood
- Family traditions
- Dreams and aspirations
- Relationships
- Life experiences
- Life lessons
- Legacy

The AI generates 3, 5, or 10 open-ended questions based on the user's selected interview length, memory category, family member's background, and previously answered interview questions.

Only one question is displayed at a time.

The user can save an answer and continue or skip a question.

The application displays the current question number and interview progress.

Interview questions, saved answers, and progress are stored automatically so the user can continue later in the same browser.

After completing an interview, users can click View Saved Memories to navigate directly to the Memory Archive, automatically filtered by the family member they interviewed. This improvement was added following the independent user testing session.

### 3. Memory Archive

Users can:

- View saved memories.
- Filter memories by family member and category.
- Edit saved answers.
- Delete memories after confirming the action.
- Attach multiple photographs to a saved memory.
- Preview, replace, remove, and download each attached photograph individually.

Memories are created through guided interviews rather than through a separate manual memory form.

Photographs may be attached to a memory after it is saved in the archive.

### 4. AI Memoir Generator

Users select saved memories belonging to one family member.

The AI organizes the selected memories into a meaningful first-person memoir.

The AI must not invent events, dates, names, emotions, or personal experiences.

The generated memoir is clearly labeled as an AI-generated draft.

Users can review, edit, and save the memoir.

Users can download the current generated draft or a saved memoir as a PDF. The PDF includes Before I Forget branding, the family member's name and optional profile photograph, the complete memoir, photographs attached to the memories used for the memoir, and the closing line "Every life has a story worth remembering." The PDF is assembled in the browser and does not send its text or photographs to a server.

### 5. Persistent Data

Profiles, interviews, memories, and saved memoirs are stored using localStorage. Profile photographs and memory photographs are stored as image files in IndexedDB; localStorage records keep only their image IDs.

Information remains available after refreshing or reopening the application in the same browser.

The application does not require an account or login.

Photographs remain local to the browser and are never included in requests to the AI service. Existing profiles, memories, and unfinished interviews remain intact when photo support is added.

## Product Decisions From the AI Interview

### Decision 1: Guided Interview

I chose to display one question at a time instead of displaying all five questions together.

I want the experience to feel like a personal conversation rather than a questionnaire.

### Decision 2: Written Memories With Optional Photographs

I decided to add optional photographs to family profiles and saved memories.

Photograph files are stored locally in IndexedDB to avoid localStorage size limits. Profile and memory records store references to those files. This keeps photographs private to the browser and separate from the AI features.

JPEG, PNG, and WebP files are accepted, with a maximum size of 5 MiB per photograph. Memory attachments have no fixed count limit. Users can preview, replace, remove, or download individual photographs. Existing text data and unfinished interviews remain compatible and are not rewritten during photo storage setup.

### Decision 3: First-Person Memoir

I chose first-person memoirs instead of third-person biographies.

I think this format feels more personal because the story reads as though the family member is telling it themselves.

The memoir will be labeled as an AI-generated draft rather than an exact transcript of the person's words.

### Decision 4: Resume Unfinished Interviews

I chose to save interview progress so users can return later.

Meaningful conversations should not feel rushed, and users may need multiple sessions to complete an interview.

### Decision 5: Guided Interviews Only

I chose to create memories through guided interviews rather than adding a separate manual memory form.

I want the AI interview to remain the central experience of the application.

### Decision 6: Flexible Interview Length

The AI initially recommended generating exactly five questions for every interview. I decided to change this because not every conversation with a family member will be the same length.

As an international student, sometimes I only have a few minutes to talk to my family over the phone, while other times I can spend much longer talking to them.

I want users to have the option to choose between 3, 5, or 10 interview questions depending on how much time they have.

I believe this makes the application more flexible, personal, and realistic for everyday use.

### Decision 7: Private Local Photo Storage

I chose IndexedDB for photograph files because image data should not be stored in localStorage. Only image IDs are kept with the existing profile and memory records. The AI request payloads remain unchanged and never contain photographs.

### Decision 8: Downloadable Memoir PDFs

I chose to let users download generated drafts and saved memoirs as PDFs. The browser builds each document from the memoir and its selected memories, using jsPDF 2.5.2 from a version-pinned CDN URL. This keeps the PDF feature simple and keeps private text and photographs in the browser.


## AI Requirements

The AI must:

- Generate exactly 3, 5, or 10 open-ended interview questions, depending on the user's selected interview length.
- Personalize questions using the provided family member information.
- Respect the selected memory category.
- Avoid repeating previously answered questions.
- Avoid unsupported assumptions.
- Use only supplied memories when generating memoirs.
- Avoid inventing personal information.
- Use a warm and respectful tone.

The AI will be called through a server-side Vercel function.

The API key must remain in Vercel environment variables and must never appear in the repository.

The deployed application will use a personal API key with a credit limit, not the Babson class key.

## Data and Privacy

The application stores:

- Family member profiles
- Interview questions
- Interview progress
- Written memories
- Memory categories
- Recording dates
- Generated memoirs
- Profile and memory photograph references in localStorage
- Photograph files in browser IndexedDB

Data is stored locally in the user's browser.

PDF files are generated locally from the selected memoir, family profile, and selected memory photographs. The PDF library is loaded from a pinned CDN version, but profile details, memoir text, and photographs are not uploaded to that CDN or to an API for PDF generation.

The application will explain that selected information is sent to an external AI service when generating questions or memoirs.

Users should only share information they have permission to share.

Local storage and photographs are not encrypted, synchronized, or backed up by the application. Photographs may be removed if the user clears browser data. Missing files and browser storage failures must not erase text profiles, memories, or interview progress.

## Application States

### Empty

Display a welcome message and a button to create the first family member profile.

### In Use

Display existing profiles, active interviews, saved memories, and saved memoirs.

### Invalid Input

Display clear validation messages when required information is missing.

Do not save blank profiles or blank memories.

Do not generate a memoir without selected memories.

### Loading

Display a loading message while waiting for the AI.

Disable the corresponding generation button to prevent duplicate requests.

### Error

Display a helpful error message and a retry option when an AI request fails.

Do not delete existing memories or interview progress.

### Long Answer

Display long memoirs in a readable format without horizontal scrolling or overlapping elements.

### Photo Errors
Display a helpful message for unsupported or oversized files, failed uploads, unavailable photographs, and IndexedDB storage errors. Keep existing text data and interview progress available. Never send photographs to the AI service.

### PDF Errors
If the PDF library is unavailable or document generation fails, show a helpful message and preserve the draft, saved memoir, and photos. Missing photos may be omitted from the PDF with a notice; downloading a memoir without photographs must still work.

## Acceptance Criteria

- Users can create, edit, and delete profiles.
- AI generates the selected number of personalized questions: 3, 5, or 10.
- Users can answer or skip interview questions.
- Interview progress survives a page refresh.
- Users can edit, delete, and filter memories.
- Users can generate, edit, and save memoirs.
- Missing inputs display validation messages.
- Failed AI requests display an error and allow retrying.
- Long responses remain readable.
- The application works on phones and laptops.
- Users can add, edit, and remove optional profile photographs.
- Users can attach multiple photographs to a saved memory and preview, replace, remove, and download them individually.
- Only JPEG, PNG, and WebP photographs up to 5 MiB each are accepted.
- Photograph files persist across refreshes in IndexedDB and are not sent to the AI service.
- Photo failures do not remove profiles, memories, or unfinished interviews.
- The live website is accessible without signing in.
- Every fetch uses try/catch and checks response.ok.
- No API keys appear in the repository.
- Users can download both generated drafts and saved memoirs as PDFs.
- PDFs contain Before I Forget branding, the family member's name, optional profile photo, the complete memoir, photos from the memoir's selected memories, and the closing line.
- Long memoirs and photo sections span pages without clipped text; images retain their proportions.
- PDF downloads work with zero attached photographs and on mobile and desktop.
- PDF generation errors do not change or delete existing data.

## User Testing Plan

Since I am building this application for myself, I will ask another person to use the deployed application while I observe without helping.

I will ask them to create a profile, generate interview questions, save a memory, and generate a memoir.

I will record what they tried and where they struggled.

I will make at least one improvement based on their actual experience and link the corresponding commit in README.md.
PDF verification must cover generated and saved memoir downloads, text spanning multiple pages, profile and selected-memory photographs, image proportions, a memoir with no photos, unavailable PDF library/storage errors, and mobile and desktop layouts. Record only tests that were actually performed in README.md.

Photo feature verification must also cover valid and invalid file types, the 5 MiB size limit, upload and storage failures, replacement/removal/download, refresh persistence, missing image references, and responsive use on a phone and laptop. These checks are pending until performed and recorded in README.md.

## Later List

The following features remain outside the project scope:

- Voice recordings
- Sharing memories with family members
- User accounts
- Cross-device synchronization
- Manually adding memories outside guided interviews

New feature ideas will be added here before they are implemented.

## Technology

- HTML for page structure
- CSS for styling and responsive design
- JavaScript for application functionality
- localStorage for persistent data
- jsPDF 2.5.2, loaded from a version-pinned CDN URL for local PDF creation
- OpenRouter for AI generation
- Vercel for deployment and server-side API requests

No additional frameworks are planned for the initial version.

## Definition of Done

The application is complete when the core features work on the deployed website, every planned state and AI test has been verified, a real user has tested it, and an improvement has been made based on that user's experience.

All final test results and user testing evidence will be documented in README.md.
