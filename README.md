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
- Automatically preserve saved information using browser localStorage.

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
- localStorage: Stores family profiles, interview progress, memories, and memoirs in the user's browser.
- OpenRouter API: Generates personalized interview questions and memoir drafts.
- Vercel Serverless Functions: Handles AI requests without exposing the API key to the browser.
- GitHub: Version control and project development history.
- Vercel: Website deployment.

No external frontend frameworks or libraries were used.

## How the AI Works

The application sends structured requests to a serverless function located in `api/ask.js`.

For interview questions, the AI receives the selected family member's profile, interview category, requested number of questions, and previously answered questions.

The AI is instructed to generate meaningful, open-ended questions, personalize them using the available information, avoid repeating previous questions, and avoid inventing personal details.

For memoir generation, the AI receives selected saved memories and is instructed to organize them into a first-person story without inventing additional experiences.

The generated memoir is presented as an AI-generated draft that the user can review and edit before saving.

API requests use try/catch and check response.ok to handle unsuccessful requests.

The production API key is stored in Vercel environment variables rather than in the repository.

## Data and Privacy

Family profiles, interview progress, memories, and saved memoirs are stored locally in the user's browser.

Visitors using different browsers or devices do not automatically have access to each other's saved information.

The application does not require an account and does not synchronize information between devices.

Selected profile information and memories are sent to an external AI service when generating questions or memoirs. Users should only share information they have permission to share.

Users should review AI-generated content before saving it because AI can make assumptions or produce inaccurate information.

## Tests

**Testing date:** December 2, 2026

**Live URL:** https://before-i-forget-eight.vercel.app/

I tested the deployed application using Chrome, including an incognito window, and checked the website on my phone.

### Application State Tests

| State | Test | Expected Result | Actual Result |
| --- | --- | --- | --- |
| Empty | Open the live website in an incognito window. | No previously saved profiles, memories, or memoirs appear. | Passed during initial testing. The website displayed its empty states. |
| In use | Create a profile, generate questions, answer questions, save memories, and generate a memoir. | The main features work together and preserve the user's information. | Passed. Questions, memories, and memoirs were successfully generated and saved. |
| Invalid input | Click Save & Continue without entering an answer. | A visible warning appears and no empty memory is saved. | Initially, the application prevented the empty answer from being saved but did not show a visible warning near the answer box. I fixed this and retested it successfully. |
| Loading | Generate interview questions. | The application displays a loading message while waiting for the AI response. | Passed during initial testing. |
| Error | Disconnect Wi-Fi after opening the website and attempt to generate questions. | An error message appears, the existing interview remains available, and the user can retry. | Passed. The website displayed "We couldn't generate your questions. Please try again." The existing interview remained visible. |
| Error recovery | Reconnect to the internet and generate questions again. | The application successfully generates new questions. | Passed. New interview questions were generated successfully. |
| Long answer | Save a detailed interview answer and generate a memoir. | Long text remains readable and fits within the layout. | Passed in the tested examples. |
| Data persistence | Refresh the website after saving profiles, memories, and memoirs. | Previously saved information remains available. | Passed. Saved information remained available after refreshing. |
| Mobile layout | Open and use the deployed website on a phone. | The layout, navigation, buttons, and text remain readable and usable. | Passed based on my phone test. |

### AI-Specific Tests

| Test | Expected Result | Actual Result |
| --- | --- | --- |
| Childhood questions | Generate meaningful, open-ended childhood questions. | Passed. The AI generated relevant questions about childhood memories and experiences. |
| Family traditions | Change the category to Family traditions. | Passed. Questions focused on family customs, celebrations, and traditions. |
| Personalization | Provide a profile with hobbies and personal interests. | Passed. The AI incorporated interests such as gardening, traveling, and spending time with children. |
| Memoir generation | Generate a memoir using three saved memories. | Passed in my test. The AI produced a first-person memoir based on the selected memories. |
| Minimal information | Create a fictional profile named Alex without background information. | Passed with a limitation. The AI generated general questions without inventing specific hobbies or locations, although some questions assumed that family traditions existed. |
| Repeated interviews | Save an answer and generate another interview for the same person and category. | Passed in my test. The previously answered question was not repeated. |
| Question count | Select the five-question option. | Passed. The application generated the requested number of questions. |

### Additional Observations

The AI successfully personalized interview questions using the information provided in family profiles.

However, some questions assumed a connection between a person's childhood experiences and their current interests. This is a limitation of AI-generated questions, and users can skip questions that are not appropriate.

The repeated-question test passed in my example, but AI-generated questions are not guaranteed to be completely different every time.

### Testing Improvement

During testing, I discovered that clicking Save & Continue with an empty answer did not provide sufficiently visible feedback.

I updated the button's event listener to validate the answer, display a message directly beside the answer field, and prevent the user from continuing until an answer is entered.

I tested the updated behavior on the deployed website and confirmed that the warning appeared.

The initial empty-state and loading tests still need to be repeated on the latest deployed version before the final submission.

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

The main workflow was successful. I am reviewing opportunities to improve the user experience based on this test.


## Required Question: Reviewing AI Output

One piece of AI-generated code that I did not accept as-is was the original validation for saving interview answers.

During live testing, I clicked Save & Continue without entering an answer. Although the application prevented the empty answer from being saved, it did not display a sufficiently visible warning explaining why the user could not continue.

I realized that this could confuse users because it appeared as though the button was not working.

I changed the JavaScript event listener to check whether the answer was empty, display a validation message using setCustomValidity() and reportValidity(), and return focus to the answer field.

I also added an input event listener to clear the validation message when the user starts typing.

After deploying the change, I repeated the invalid-input test and confirmed that the warning appeared.

Relevant commit: Fix empty interview answer validation

Commit history:
https://github.com/azracengel/before-i-forget/commits/main/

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