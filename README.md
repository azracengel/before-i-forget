# Before I Forget

*Every life has a story worth remembering.*

## Live Website

https://before-i-forget-eight.vercel.app/

## About the Project

Before I Forget is an AI-powered family memory archive that helps people preserve the stories, experiences, traditions, and memories of their loved ones.

I built this application for myself, Azra Cengel, an international student at Babson College. Since I live away from my family, I realized how important it is to preserve their stories and memories while I still have the opportunity to ask them questions.

Sometimes we forget to ask our parents and grandparents about their childhood, dreams, experiences, and the little things that made them who they are. I wanted to create something meaningful that would encourage these conversations and allow families to preserve their memories for future generations.

## Features

- Create, edit, and delete family member profiles.
- Generate personalized AI interview questions based on a family member's background and selected category.
- Choose between 3, 5, or 10 interview questions.
- Answer questions one at a time and save interview progress.
- Preserve, edit, filter, and delete memories in the Family Archive.
- Generate first-person AI-assisted memoirs from selected memories.
- Review, edit, and save generated memoirs.
- Download generated and saved memoirs as branded PDFs with selected memory photographs.
- Add optional profile photographs and attach multiple photographs to saved memories.
- Preview, replace, remove, and download memory photographs individually.
- Automatically preserve text data using localStorage and photograph files using IndexedDB.

## How to Use

1. Open the live website.
2. Go to My Family and create a family member profile.
3. Enter their name, relationship, and optional background information.
4. Click Begin Their Story.
5. Choose an interview category and the number of questions.
6. Click Generate Interview Questions.
7. Answer each question and click Save & Continue, or skip a question.
8. Visit the Archive to review and manage saved memories.
9. Go to Memoirs and select a family member and their saved memories.
10. Generate a memoir, review and edit the AI-generated draft, and save it.

## Technologies Used

- HTML: Website structure and content.
- CSS: Visual design and responsive layout.
- JavaScript: Application functionality, validation, interviews, memory management, and AI integration.
- localStorage: Stores family profiles, interview progress, memories, memoirs, and photo references in the user's browser.
- IndexedDB: Stores JPEG, PNG, and WebP photograph files locally, up to 5 MiB per file.
- jsPDF 2.5.2: Loaded from a version-pinned cdnjs URL to create memoir PDFs locally in the browser.
- OpenRouter API: Generates personalized interview questions and memoir drafts.
- Vercel Serverless Functions: Handles AI requests without exposing the API key to the browser.
- GitHub: Version control and project development history.
- Vercel: Website deployment.

No frontend framework is used. jsPDF 2.5.2 is the only frontend library and is loaded from a pinned CDN URL for local PDF generation.

## How the AI Works

The application sends structured requests to a serverless function located in `api/ask.js`.

For interview questions, the AI receives the selected family member's profile, interview category, requested number of questions, and previously answered questions.

The AI is instructed to generate meaningful, open-ended questions, personalize them using the available information, avoid repeating previous questions, and avoid inventing personal details.

For memoir generation, the AI receives selected saved memories and is instructed to organize them into a first-person story without inventing additional experiences.

The generated memoir is presented as an AI-generated draft that the user can review and edit before saving.

API requests use try/catch and check response.ok to handle unsuccessful requests.

The production API key is stored in Vercel environment variables rather than in the repository.

## Data and Privacy

Family profiles, interview progress, memories, and saved memoirs are stored locally in the user's browser. Profile and memory photographs are stored locally in IndexedDB; localStorage records contain only image IDs.

Visitors using different browsers or devices do not automatically have access to each other's saved information.

The application does not require an account and does not synchronize information between devices.

Photographs are not sent to the external AI service. They remain available after refresh in the same browser, but they are not encrypted, backed up, or synchronized. Clearing browser data may delete them. Existing text data and unfinished interviews are retained when photo support is used.

PDFs are assembled locally in the browser. The PDF library itself loads from a pinned CDN version; memoir text and local photographs are not uploaded for PDF generation.

Selected profile information and memories are sent to an external AI service when generating questions or memoirs. Users should only share information they have permission to share.

Users should review AI-generated content before saving it because AI can make assumptions or produce inaccurate information.

## Tests

**Final testing date:** December 7, 2026

**Live URL:** https://before-i-forget-eight.vercel.app/

### Photo Feature Tests

Automated browser checks were performed locally on December 11, 2026. A fictional profile photograph was created, displayed, replaced, removed, and verified in IndexedDB. Multiple photographs were attached to one memory; preview, replacement, removal, and persistence after refresh were checked. Unsupported GIF and a file over 5 MiB displayed validation messages. A missing photo reference displayed a fallback while retaining the written memory. A simulated IndexedDB write rejection displayed an error and left the memory unchanged. Deleting the test profile removed its memory and photo files. At a 390px viewport, the page had no horizontal overflow. The temporary test profile, memory, and photo files were removed after testing.

The download control was verified to create a named link to the local photo blob. The local `file:` browser sandbox did not report a completed download event, so actual downloaded-file verification remains pending. These were automated local-browser checks, not manual tests on the deployed website or a physical phone.

### Remaining Manual Checks

- Verify an actual photo download on the deployed HTTPS site.
- Test JPEG and WebP uploads in addition to the locally checked PNG.
- Simulate IndexedDB write failure and a missing photo file; confirm friendly errors and unchanged text data.
- Test an actual browser storage quota/permission failure; the automated check mocked the IndexedDB write rejection.
- Inspect the AI network requests to confirm no photograph content or photo references are sent.
- Test the feature on a physical phone and laptop, including refresh persistence and touch controls.

### PDF Feature Tests

Automated browser checks were performed locally on December 11, 2026 using fictional QA records and a mocked memoir response. Generated a 15,690-character draft PDF and captured valid `%PDF-1.3` output across nine pages. The PDF text included the family name, final story marker, and closing line. It embedded the profile and selected-memory photographs with measured 2:1 and 0.5:1 width-to-height ratios. A saved memoir with photographs generated two pages. A saved memoir with no photographs generated a valid one-page PDF with its text and closing line. Simulating an unavailable jsPDF library displayed a helpful error while leaving the saved memoir visible. At a 390px viewport, the page had no horizontal overflow and the PDF button measured 312px by 55px. QA records were removed from both browser origins afterward.

The jsPDF save path completed, but the integrated browser did not emit a download event on either `file:` or localhost. Therefore, actual receipt/opening of the downloaded file has not been verified.

### Remaining Manual Checks

- Confirm an actual generated and saved PDF downloads and opens on the deployed HTTPS site.
- Test actual PDF downloads on a physical phone and laptop.
- Remove or corrupt one selected memory photo and confirm it is omitted with a helpful notice while the memoir still downloads.

I repeated the application tests on the latest deployed version after implementing the View Saved Memories button. I tested the website using Chrome in an incognito window and checked the mobile version on my phone.

### Application State Tests

| State | Test | Expected Result | Actual Result |
| --- | --- | --- | --- |
| Empty | Open the live website in a fresh incognito session. | No previously saved information appears. | Passed. The website displayed its empty states. |
| In use | Create a fictional profile named Elizabeth, generate interview questions, save three memories, and generate a memoir. | All main features work together. | Passed. I successfully completed the main workflow. |
| Invalid input | Click Save & Continue without entering an answer. | A visible warning appears and the user remains on the same question. | Passed. The warning appeared and prevented an empty answer from being saved. |
| Loading | Generate interview questions. | The button displays a loading message. | Passed. The button displayed "Preparing your questions..." while waiting for the AI response. |
| Error | Disconnect Wi-Fi and attempt to generate questions. | An error message appears without removing existing information. | Passed. The website displayed an error message and preserved the previous interview. |
| Error recovery | Reconnect to Wi-Fi and generate questions again. | The application successfully generates questions. | Passed. The AI generated five new questions. |
| Long answer | Save detailed childhood memories and generate a memoir. | Long text remains readable and fits within the layout. | Passed. The memories and memoir were displayed correctly. |
| Data persistence | Refresh the website after saving memories and a memoir. | Saved information remains available. | Passed. Elizabeth's three memories and memoir remained available after refreshing. |
| Mobile layout | Open and use the website on a phone. | The website remains readable and usable on a smaller screen. | Passed. The mobile version worked correctly. |
| Archive navigation | Complete an interview and click View Saved Memories. | The user is taken directly to the Archive, filtered by the interviewed family member. | Passed. The button displayed the appropriate saved memories. |

### AI-Specific Tests

| Test | Expected Result | Actual Result |
| --- | --- | --- |
| Childhood questions | Generate meaningful, open-ended childhood questions. | Passed. The AI generated questions about growing up in London, childhood games, and nature. |
| Family traditions | Generate questions using the Family traditions category. | Passed in the reviewed example. The AI generated a relevant question connected to Elizabeth's grandchildren. |
| Personalization | Provide a profile with personal interests and background information. | Passed. The AI incorporated Elizabeth's background in London and her interest in gardening. |
| Memoir generation | Generate a memoir using three saved memories. | Passed. The AI produced a coherent first-person story consistent with the reviewed memories. |
| Minimal information | Create a fictional profile named Alex without background information. | Passed. The AI generated general childhood questions without inventing specific hobbies, locations, or personal events. |
| Repeated interviews | Generate another childhood interview for Elizabeth after saving three previous answers. | Passed. The new questions explored family traditions, friendships, and education without directly repeating the original questions. |
| Question count | Generate interviews using the three-question and five-question options. | Passed. Both interviews contained the requested number of questions. |

### Additional Observations

The AI successfully personalized questions based on the information provided in family profiles.

When background information was missing, the AI generated more general questions instead of inventing specific personal details.

Some AI-generated questions may still contain assumptions or explore similar themes. Users can skip questions that are not appropriate.

During repeated testing, I experienced a temporary issue where the AI did not generate questions. I retried the request, and the application successfully generated questions again. The exact cause of the temporary failure was not confirmed.

AI responses can vary between requests, so successful results in these tests do not guarantee that every future response will be accurate or unique.

### Testing Improvements

During my earlier testing, I discovered that clicking Save & Continue with an empty answer did not provide sufficiently visible feedback.

I improved the validation by adding a visible warning and returning focus to the answer field. I repeated this test on December 7 and confirmed that the warning still worked correctly.

Following the independent user test, I also added a View Saved Memories button to make navigation between the interview and the Family Archive more intuitive.

I tested this improvement on the deployed website and confirmed that it worked correctly.


## User test

**Tester:** Olympia, a fellow Babson College student.

### Testing Process

Since I built this application for myself, I asked my friend Olympia to independently test the live website.

Olympia completed the following tasks:

- Opened the deployed website.
- Created a fictional family member profile.
- Entered background information about the family member.
- Generated three personalized AI interview questions.
- Answered and saved the interview questions.
- Generated an AI-assisted memoir.
- Reviewed the generated memoir.

### Observations

Olympia successfully completed the main tasks. The AI-generated questions were detailed and personalized based on the background information she provided about her fictional family member.

She was also able to generate and review a memoir using the memories she had saved.

The test demonstrated that the application's main features work together successfully and that another user can navigate the interview and memoir generation process.

### User Testing Improvement

After observing Olympia's experience, I identified an opportunity to make the transition between completing an interview and accessing saved memories more intuitive.

Although Olympia successfully completed the main tasks, I realized that users could benefit from a more direct way to access their saved memories.

I added a "View Saved Memories" button that appears after an interview is completed. When clicked, the button automatically takes the user to the Family Archive and filters the saved memories by the family member they just interviewed.

After deploying this improvement, I tested the feature on the live website and confirmed that the button worked correctly and displayed the appropriate memories.

This improvement makes the user experience more intuitive and creates a smoother transition between interviewing family members and reviewing their preserved stories.

**Improvement commit:** [Add direct navigation to saved memories after interview](https://github.com/azracengel/before-i-forget/commit/bbed52516f2ccb79f239d3517ba5f29ee5f5d8d2)



## Required Question: Reviewing AI Output

One piece of AI-generated code that I did not accept as-is was the original validation for saving interview answers.

During live testing, I clicked Save & Continue without entering an answer. Although the application prevented the empty answer from being saved, it did not display a sufficiently visible warning explaining why the user could not continue.

I realized that this could confuse users because it appeared as though the button was not working.

I changed the JavaScript event listener to check whether the answer was empty, display a validation message using setCustomValidity() and reportValidity(), and return focus to the answer field.

I also added an input event listener to clear the validation message when the user starts typing.

After deploying the change, I repeated the invalid-input test and confirmed that the warning appeared.

**Relevant commit:** [Fix empty interview answer validation](https://github.com/azracengel/before-i-forget/commit/406c4b68a125588c31f4f89a0ad324da09852754)


## What I Learned

This project taught me how to build a complete web application by breaking a larger idea into smaller features and developing them one at a time.

I learned how to use an AI model for a specific purpose rather than simply creating a general chatbot. I also learned how to write instructions that help the AI generate more relevant and personalized responses.

Working with localStorage helped me understand how a website can preserve information without requiring a database or user account.

I also learned the importance of protecting API keys, handling unsuccessful requests, validating user input, and testing an application on its actual deployed website.

One of the most important things I learned was that having working code does not necessarily mean that the user experience is complete. Testing helped me discover small problems that I would not have noticed otherwise.

Most importantly, I enjoyed building something that has personal meaning to me. Before I Forget is not just a class project. It is something I would genuinely like to use to preserve my family's stories.

## Future Improvements

- Voice recordings of family interviews.
- Family photographs attached to memories.
- Downloadable memoirs.
- Sharing memories with family members.
- Optional accounts and synchronization between devices.
- Manual memory entry outside guided interviews.

These features are outside the current project scope.

## Author

Azra Cengel

Babson College

OIM 3690 — Web Technologies

Fall 2026