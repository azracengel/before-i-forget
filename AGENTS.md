
# Agent Instructions — Before I Forget

## Project Purpose

Before I Forget is an AI-powered family memory archive built for Azra Çengel.

The application helps users preserve family stories through guided interviews, saved memories, and AI-generated first-person memoirs.

## Planning Rules

- Read PROPOSAL.md, PRD.md, and DESIGN.md before writing code.
- Follow the approved project scope.
- Do not add features that are not in PRD.md.
- Add new feature ideas to the Later list before implementing them.
- Ask before changing an existing product decision.
- Work on one feature at a time.

## Code Rules

- Use HTML, CSS, and vanilla JavaScript.
- Keep code readable and understandable for a college web technology student.
- Use descriptive variable and function names.
- Separate page structure, styling, and functionality.
- Avoid unnecessary dependencies.
- Explain what each change does and why.
- Show changes before asking me to commit them.
- Do not modify unrelated files.

## AI Integration Rules

- Use a server-side Vercel function to call OpenRouter.
- Never expose the API key in frontend code.
- Never commit API keys or environment files.
- Read the API key from Vercel environment variables.
- Do not use the Babson class key in the deployed application.
- Every fetch must be inside try/catch.
- Every fetch must check response.ok.
- Validate the structure of AI responses before displaying or saving them.
- Display a helpful error message when a request fails.
- Prevent duplicate AI requests.

## Interview Rules

- Generate exactly 3, 5, or 10 open-ended questions based on the user's selected interview length.
- Display one question at a time.
- Personalize questions using the selected family member and category.
- Use previously answered interview questions to reduce repetition in new interviews.
- Avoid repeating previously answered questions.
- Do not invent information about family members.
- Allow users to skip questions.
- Do not save skipped questions as empty memories.
- Save interview progress so users can resume later.

## Memoir Rules

- Generate memoirs using only the selected saved memories.
- Use first-person narration.
- Do not invent names, dates, events, emotions, or experiences.
- Do not present generated text as a verified transcript.
- Label the result as an AI-generated draft.
- Allow users to edit the memoir before saving it.
- Do not combine memories from different family members.

## Data Rules

- Use localStorage for profiles, memories, interview progress, and memoirs.
- Store profile and memory photograph files in IndexedDB; keep only image IDs in localStorage records.
- Accept JPEG, PNG, and WebP photographs up to 5 MiB each. Validate type and size before storage.
- Keep photographs local to the browser and never include them in AI API requests.
- Preserve existing profile, memory, and unfinished interview data when adding photo references.
- Handle missing images and IndexedDB errors without deleting related text data; remove stored files when their owning profile, memory, or attachment is deleted.
- Assign unique identifiers to saved records.
- Keep memories associated with the correct family member.
- Validate data before saving.
- Handle missing or invalid stored data gracefully.
- Confirm destructive actions before deleting data.
- Do not erase saved information when an AI request fails.
- Never include actual private family memories in the public repository.
- Use fictional sample data for development and testing.
- Explain when information is sent to an external AI service.
- Display user-provided and AI-generated text safely without injecting raw HTML.

## Design Rules

- Follow DESIGN.md.
- Use the specified ivory and burgundy color palette.
- Maintain consistent typography and spacing.
- Keep the application readable on phones and laptops.
- Make all buttons and forms accessible.
- Display clear empty, invalid input, loading, error, and long answer states.

## Testing Rules

- Test each feature after implementing it.
- Test all states described in PROPOSAL.md.
- Verify that saved information survives refreshing the page.
- Test failed AI requests.
- Test missing inputs.
- Test long AI responses.
- Test photo type and size validation, upload/storage errors, preview, replacement, removal, individual download, and persistence after refresh.
- Verify missing photo records do not break profile or memory rendering and photographs are absent from AI request payloads.
- Test the deployed application in a private browser window.
- Test on both a phone and a laptop.
- Repeat AI tests whenever the AI instructions change.
- Repeat all required tests after the final code change.
- Never claim a test passed unless it was actually performed.
- Record actual test results and dates in README.md.

## Git Rules

- Keep commits small and focused.
- Use descriptive commit messages.
- Commit planning documents before the code they govern.
- Review each change before committing.
- Do not combine the entire application into one commit.
- Record scope changes in PRD.md.
- If the agent makes the same mistake twice, add a specific rule to this file and commit it.

## User Testing Rules

- Do not invent user feedback.
- Record what the real user tried and where they struggled.
- Make a change based on observed user behavior.
- Document the change and its commit link in README.md.

## Definition of Done

A feature is complete only when it works as described in PRD.md, follows DESIGN.md, handles relevant application states, and has been tested.

The project is complete only when the deployed application works, the required tests have been performed, and the final README contains actual test results, user testing evidence, and the required AI reflection.
