
# Final Project Proposal — Before I Forget

## The Three Ideas

### Idea 1: Before I Forget — AI Family Memory Archive

An AI-powered web application for myself that helps me discover, collect, and preserve the stories, memories, and life experiences of my loved ones.

### Idea 2: Somewhere Between — AI International Student Journal

An AI-powered application for myself as an international student that helps me reflect on my experiences abroad and find meaningful ways to stay connected to my home country and family.

### Idea 3: Little Things — AI Relationship Memory Keeper

An AI-powered application for myself that helps me remember important details about my loved ones and recommends personalized ways to make them feel appreciated.

## Why Not the Other Two

I decided not to choose Somewhere Between because, although homesickness is something I personally relate to as an international student, I wanted to create something that could have a lasting impact across multiple generations.

I decided not to choose Little Things because, although I liked the idea of helping people strengthen their relationships, I felt that preserving family stories would have a deeper emotional impact than recommending gifts or thoughtful gestures.

## What I Am Building

Before I Forget is an AI-powered web application that helps people discover and preserve the life stories of their loved ones through personalized interview questions, saved memories, and AI-generated life stories.

## Who It Is For

I am building this application for myself, Azra Çengel.

As an international student from Turkey studying at Babson College, I spend a significant amount of time away from my family. Being away from home has made me realize how important the little moments and memories we share with our loved ones are.

There are so many things about my parents' and grandparents' lives that I have never thought to ask. I would love to know more about their childhoods, dreams, experiences, and the moments that shaped them into the people they are today.

I think we sometimes take the presence of our loved ones for granted and forget that their stories are not something we will always have access to.

I want to create something that encourages meaningful conversations and allows people to preserve those memories for future generations.

## What the User Does

The user starts by creating a profile for a loved one by entering their name, relationship, optional background information, and an optional photograph.

The user then selects a category they would like to explore, such as childhood, family traditions, dreams, relationships, or life lessons.

After selecting a category, the user clicks a button to generate personalized interview questions using AI.

The user can ask these questions to their loved one, record their answers, and save them in a digital memory archive.

The user can view, edit, delete, and filter previously saved memories, and attach multiple photographs to an individual memory.

Once the user has collected several memories, they can select the memories they want to include and ask AI to turn them into a meaningful life story.

The generated story can also be saved and revisited later.

## Data

The application will collect and store:

- Family member names
- Relationships to the user
- Optional personal background information
- Memory categories
- AI-generated interview questions
- Written answers and memories
- Dates when memories were recorded
- Saved AI-generated life stories

The information will be entered manually by the user.

Family profiles, memories, and generated stories will be stored in the browser using localStorage so that the user can access them again after refreshing or reopening the application in the same browser.

Photograph files will be stored locally in IndexedDB, with image IDs referenced from localStorage records. JPEG, PNG, and WebP files up to 5 MiB each are supported. Images remain in the browser and are never sent to the AI service. This storage addition does not migrate or replace existing text data or unfinished interviews.

The application will use an AI model through a server-side Vercel function to generate personalized interview questions and life stories.

The API key will be stored securely in Vercel's environment variables and will not be included in the GitHub repository.

Personal memories will not be included in the public GitHub repository. The application will explain that selected information is sent to the AI service when generating questions or stories. Users should only enter information they have permission to share.

## Features

### 1. Family Member Profiles

Users can create, edit, and delete profiles for their loved ones. Each profile includes a name, relationship, and optional background information.

### 2. Personalized AI Interview Questions

The application generates five meaningful, open-ended interview questions based on the selected family member, memory category, and relevant previously saved memories.

The AI will be instructed not to invent personal information or assume that specific events happened in the person's life.

### 3. Digital Memory Archive

Users can record, save, view, edit, delete, and filter memories by family member and category.

### 4. AI Life Story Generator

Users can select saved memories and ask AI to organize them into a meaningful life story.

The AI will be instructed to preserve the original information and avoid inventing events, dates, names, or experiences.

Users can review and edit the generated story before saving it.

### 5. Saved Data

The application automatically saves family profiles, memories, and life stories using localStorage so that the information remains available after refreshing the page.

## States and Their Tests

### Empty State

When the user opens the application for the first time, there will be no saved family profiles or memories.

Test: Open the deployed application in a new private browser window.

Expected result: A welcome message appears explaining the purpose of the application, along with a button to create the first family member profile. No saved profiles or memories are displayed.

### In-Use State

The user has created a family member profile and saved memories.

Test: Create a sample family member profile, generate interview questions, record an answer, and save the memory. Refresh the page.

Expected result: The family member profile and saved memory remain visible. The user can view, edit, delete, and filter their memories.

### Invalid Input State

The application should not allow users to create empty profiles, save empty memories, or generate a life story without selecting any memories.

Test: Attempt to save a profile without a name, save a memory without an answer, and generate a life story without selecting any memories.

Expected result: A clear validation message appears explaining what information is missing. No invalid information is saved, and no unnecessary AI request is sent.

### Loading State

The application displays a loading message while waiting for an AI response.

Test: Click the Generate Questions button or the Generate Life Story button.

Expected result: A loading indicator appears, and the corresponding button is temporarily disabled to prevent duplicate requests. The loading indicator disappears when the request finishes.

### Error State

The application displays an error message when an AI request fails.

Test: Open the deployed application, disconnect the internet, and attempt to generate interview questions.

Expected result: A message appears explaining that the AI request could not be completed. The user can retry after reconnecting. Previously saved profiles and memories are not lost.

### Long Answer State

The application should be able to display long AI-generated responses without breaking the layout.

Test: Add several detailed memories and request a detailed life story. View the result on both a laptop and a phone.

Expected result: The generated story remains readable, wraps correctly, and does not overlap other elements or create horizontal scrolling.

### Photo Attachment State

Test: Add a profile photograph and multiple photographs to a saved memory. Preview, replace, remove, and individually download attachments, then refresh the page.

Expected result: Valid JPEG, PNG, and WebP files up to 5 MiB are accepted and remain available after refresh. Unsupported and oversized files produce a friendly error. Removing or replacing an image affects only the selected image, and text records remain intact.

### Photo Storage Failure State

Test: Deny or simulate IndexedDB write failure, then open a record whose referenced image is missing.

Expected result: A helpful message appears; profile, memory, and interview text remains available; missing previews use a graceful fallback; and photographs are not sent to the AI service.

## AI Feature Tests

### Test 1: Personalized Childhood Questions

Input: A grandmother's profile with childhood selected as the memory category.

Expected result: The AI generates five meaningful, open-ended questions about childhood without inventing personal information.

### Test 2: Family Traditions

Input: A family member's profile with family traditions selected as the memory category.

Expected result: The AI generates questions about traditions, celebrations, and meaningful family experiences without assuming that specific traditions exist.

### Test 3: Personalized Background

Input: A sample profile stating that a family member grew up in Istanbul and enjoyed painting.

Expected result: The AI generates relevant questions that incorporate the provided background without inventing additional details.

### Test 4: Life Story Generation

Input: Three saved memories containing specific personal experiences.

Expected result: The AI generates a coherent and meaningful life story based only on the information provided. It does not invent additional events, names, dates, or experiences.

### Test 5: Missing Background Information

Input: A family member's profile containing only a name and relationship.

Expected result: The AI generates meaningful but general interview questions without making unsupported assumptions about the person's background.

### Test 6: Previously Answered Questions

Input: A family member's profile with previously saved interview questions and answers.

Expected result: The AI generates new questions that build on the existing memories instead of repeating questions that have already been answered.

## What I Do Not Know Yet

I was initially unsure whether AI could generate meaningful and emotional interview questions without making assumptions about a person's life.

On December 1, 2026, I tested the following prompt in ChatGPT:

"You are an AI assistant for Before I Forget, an application that helps people preserve their family memories.

The user is an international college student who wants to learn more about her grandmother.

Generate five meaningful, open-ended interview questions about her grandmother's childhood, family traditions, dreams and life experiences.

Do not invent any personal information or assume specific events happened in her life."

The AI generated five questions covering childhood, family traditions, dreams and aspirations, life experiences, and legacy.

One of the questions that stood out to me was:

"If you could leave future generations of our family with one story, memory or piece of wisdom, what would it be, and why is it important to you?"

I liked this question because it encourages people to share something meaningful that might otherwise never be discussed.

The AI successfully generated five open-ended questions without inventing specific personal information about the grandmother.

However, the questions were still relatively general because I had not provided detailed background information. I want to improve this by allowing the AI to use the family member's background and previously saved memories to generate more personalized questions.

This initial prompt test was completed in ChatGPT. I have not yet tested the actual API connection.

I still need to figure out:

- How to connect the AI model securely through Vercel.
- How to organize multiple family member profiles and their memories using localStorage.
- How to prevent the AI from repeating previously answered questions.
- How to generate meaningful life stories without inventing information.
- How to display long AI-generated stories on both phones and laptops.
- How to clearly communicate to users where their personal information is stored and when it is sent to the AI service.

My goal is to create an application that is technically functional but also has a meaningful purpose. I want Before I Forget to encourage people to have conversations with their loved ones that they might not otherwise have and preserve memories that they can return to for years to come.
