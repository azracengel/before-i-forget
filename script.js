
"use strict";

// Before I Forget — AI Family Memory Archive

const STORAGE_KEY = "before-i-forget-profiles";

const profileForm = document.getElementById("profile-form");
const profileMessage = document.getElementById("profile-message");
const familyList = document.getElementById("family-list");

const nameInput = document.getElementById("name");
const relationshipInput = document.getElementById("relationship");
const backgroundInput = document.getElementById("background");

const interviewPerson = document.getElementById("interview-person");
const memoirPerson = document.getElementById("memoir-person");

let editingId = null;
let profiles = loadProfiles();

// Load saved profiles
function loadProfiles() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const data = saved ? JSON.parse(saved) : [];

        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Could not load profiles:", error);
        return [];
    }
}

// Save profiles
function saveProfiles(nextProfiles) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(nextProfiles)
        );

        profiles = nextProfiles;
        return true;
    } catch (error) {
        showMessage(
            "Your changes could not be saved. Please check your browser storage.",
            "error"
        );

        return false;
    }
}

// Display feedback
function showMessage(message, type = "success") {
    profileMessage.textContent = message;
    profileMessage.className = type + "-message";
}

// Create unique IDs
function createId() {
    return crypto.randomUUID();
}

// Handle profile creation and editing
profileForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const relationship = relationshipInput.value;
    const background = backgroundInput.value.trim();

    if (!name || !relationship) {
        showMessage(
            "Please enter a name and select a relationship.",
            "error"
        );

        return;
    }

    let nextProfiles;
    const wasEditing = editingId !== null;

    if (wasEditing) {
        nextProfiles = profiles.map(function (profile) {
            if (profile.id === editingId) {
                return {
                    ...profile,
                    name,
                    relationship,
                    background
                };
            }

            return profile;
        });
    } else {
        const newProfile = {
            id: createId(),
            name,
            relationship,
            background,
            createdAt: new Date().toISOString()
        };

        nextProfiles = [...profiles, newProfile];
    }

    if (!saveProfiles(nextProfiles)) {
        return;
    }

    resetForm();
    renderProfiles();

    showMessage(
        wasEditing
            ? "Family member updated successfully."
            : name + "'s story begins here."
    );
});

// Reset profile form
function resetForm() {
    profileForm.reset();
    editingId = null;

    profileForm.querySelector("h3").textContent =
        "Add a loved one";

    profileForm.querySelector('button[type="submit"]').textContent =
        "Save Family Member";

    const cancelButton = document.getElementById("cancel-edit");

    if (cancelButton) {
        cancelButton.remove();
    }
}

// Display family profiles
function renderProfiles() {
    familyList.replaceChildren();

    if (profiles.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";

        const heading = document.createElement("h3");
        heading.textContent = "Every story starts somewhere.";

        const paragraph = document.createElement("p");
        paragraph.textContent =
            "Add your first family member to begin preserving their story.";

        emptyState.append(heading, paragraph);
        familyList.appendChild(emptyState);
    }

    profiles.forEach(function (profile) {
        const card = document.createElement("article");
        card.className = "paper-card profile-card";

        const initials = document.createElement("div");
        initials.className = "profile-initials";
        initials.textContent = profile.name
            .split(/\s+/)
            .map(word => word.charAt(0))
            .slice(0, 2)
            .join("")
            .toUpperCase();

        const relationship = document.createElement("p");
        relationship.className = "eyebrow";
        relationship.textContent = profile.relationship;

        const heading = document.createElement("h3");
        heading.textContent = profile.name;

        const background = document.createElement("p");
        background.className = "profile-background";
        background.textContent =
            profile.background || "A story waiting to be told.";

        const memoryCount = document.createElement("p");
        memoryCount.className = "memory-count";
        memoryCount.textContent = "0 memories preserved";

        const startButton = document.createElement("button");
        startButton.type = "button";
        startButton.textContent = "Begin Their Story";

        startButton.addEventListener("click", function () {
            interviewPerson.value = profile.id;

            document.getElementById("interview")
                .scrollIntoView({ behavior: "smooth" });
        });

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "secondary";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editProfile(profile.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteProfile(profile.id);
        });

        const actions = document.createElement("div");
        actions.className = "profile-actions";
        actions.append(editButton, deleteButton);

        card.append(
            initials,
            relationship,
            heading,
            background,
            memoryCount,
            startButton,
            actions
        );

        familyList.appendChild(card);
    });

    updatePersonSelectors();
}

// Update interview and memoir dropdowns
function updatePersonSelectors() {
    [interviewPerson, memoirPerson].forEach(function (select) {
        const previousValue = select.value;

        select.replaceChildren();

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select a family member";

        select.appendChild(placeholder);

        profiles.forEach(function (profile) {
            const option = document.createElement("option");

            option.value = profile.id;
            option.textContent =
                profile.name + " — " + profile.relationship;

            select.appendChild(option);
        });

        if (profiles.some(profile => profile.id === previousValue)) {
            select.value = previousValue;
        }
    });
}

// Edit an existing profile
function editProfile(id) {
    const profile = profiles.find(function (item) {
        return item.id === id;
    });

    if (!profile) {
        return;
    }

    editingId = id;

    nameInput.value = profile.name;
    relationshipInput.value = profile.relationship;
    backgroundInput.value = profile.background;

    profileForm.querySelector("h3").textContent =
        "Edit " + profile.name + "'s profile";

    profileForm.querySelector('button[type="submit"]').textContent =
        "Save Changes";

    if (!document.getElementById("cancel-edit")) {
        const cancelButton = document.createElement("button");

        cancelButton.id = "cancel-edit";
        cancelButton.type = "button";
        cancelButton.className = "secondary";
        cancelButton.textContent = "Cancel";

        cancelButton.addEventListener("click", function () {
            resetForm();
            profileMessage.textContent = "";
        });

        profileForm.querySelector('button[type="submit"]')
            .after(cancelButton);
    }

    profileForm.scrollIntoView({ behavior: "smooth" });
    nameInput.focus();
}

// Delete a profile

function deleteProfile(id) {
    const profile = profiles.find(
        item => item.id === id
    );

    if (!profile) return;

    const confirmed = window.confirm(
        "Are you sure you want to delete " +
        profile.name +
        "'s profile, memories, interviews and memoirs? " +
        "This cannot be undone."
    );

    if (!confirmed) return;

    const nextInterviewData = {
        memories: interviewData.memories.filter(
            memory => memory.profileId !== id
        ),
        session:
            interviewData.session?.profileId === id
                ? null
                : interviewData.session
    };

    const nextMemoirs = savedMemoirs.filter(
        memoir => memoir.profileId !== id
    );

    if (!saveInterviewData(nextInterviewData)) {
        showMessage("Could not remove memories.", "error");
        return;
    }

    if (!saveMemoirs(nextMemoirs)) {
        showMessage(
            "Could not remove memoirs. Some data may already have been deleted.",
            "error"
        );
        return;
    }

    const nextProfiles = profiles.filter(
        item => item.id !== id
    );

    if (!saveProfiles(nextProfiles)) return;

    if (editingId === id) {
        resetForm();
    }

    memoirOutput.replaceChildren();

    renderProfiles();
    displayQuestion();
    updateMemoryCounts();
    updateArchiveFilters();
    renderArchive();
    renderMemoirMemories();
    renderSavedMemoirs();

    showMessage(
        "Family member and associated stories deleted."
    );
}


// Initialize application
renderProfiles();



// AI Guided Interview Functionality

const generateQuestionsButton =
    document.getElementById("generate-questions");

const interviewMessage =
    document.getElementById("interview-message");

const interviewArea =
    document.getElementById("interview-area");

const categoryInput =
    document.getElementById("category");

const questionCountInput =
    document.getElementById("question-count");

const INTERVIEW_KEY = "before-i-forget-interview-data";

function loadInterviewData() {
    try {
        const data = JSON.parse(
            localStorage.getItem(INTERVIEW_KEY)
        );

        if (data && Array.isArray(data.memories)) {
            return data;
        }
    } catch (error) {
        console.error("Could not load interview data:", error);
    }

    return {
        session: null,
        memories: []
    };
}

let interviewData = loadInterviewData();

function saveInterviewData(nextData) {
    try {
        localStorage.setItem(
            INTERVIEW_KEY,
            JSON.stringify(nextData)
        );

        interviewData = nextData;
        return true;

    } catch (error) {
        showInterviewMessage(
            "Your progress could not be saved. Please try again.",
            "error"
        );

        return false;
    }
}

function showInterviewMessage(message, type = "success") {
    interviewMessage.textContent = message;
    interviewMessage.className = type + "-message";
}

generateQuestionsButton.disabled = false;
interviewMessage.textContent = "";

generateQuestionsButton.addEventListener(
    "click",
    async function () {

        const profile = profiles.find(
            person => person.id === interviewPerson.value
        );

        if (!profile) {
            showInterviewMessage(
                "Please select a family member first.",
                "error"
            );
            return;
        }

        const category = categoryInput.value;
        const count = Number(questionCountInput.value);

        if (!category || ![3, 5, 10].includes(count)) {
            showInterviewMessage(
                "Please select a category and question count.",
                "error"
            );
            return;
        }

        const existing = interviewData.session;

        if (
            existing &&
            existing.index < existing.questions.length
        ) {
            const confirmed = window.confirm(
                "Start a new interview? Your saved memories will be kept, but your unfinished interview will be replaced."
            );

            if (!confirmed) return;
        }

        generateQuestionsButton.disabled = true;
        interviewPerson.disabled = true;
        categoryInput.disabled = true;
        questionCountInput.disabled = true;

        generateQuestionsButton.textContent =
            "Preparing your questions...";

        interviewArea.inert = true;

        showInterviewMessage(
            "Finding meaningful questions for " +
            profile.name + "..."
        );

        const previousQuestions = interviewData.memories
            .filter(memory => memory.profileId === profile.id)
            .map(memory => memory.question);

        try {
            const response = await fetch("/api/ask", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    action: "questions",
                    profile: profile,
                    category: category,
                    count: count,
                    previousQuestions: previousQuestions
                })
            });

            if (!response.ok) {
                throw new Error(
                    "AI request failed: " + response.status
                );
            }

            const data = await response.json();

            if (
                !Array.isArray(data.questions) ||
                data.questions.length !== count ||
                !data.questions.every(
                    question =>
                        typeof question === "string" &&
                        question.trim()
                )
            ) {
                throw new Error("Invalid AI response.");
            }

            if (!profiles.some(p => p.id === profile.id)) {
                throw new Error("Family profile no longer exists.");
            }

            const nextData = {
                ...interviewData,
                session: {
                    profileId: profile.id,
                    category: category,
                    questions: data.questions,
                    index: 0,
                    draft: ""
                }
            };

            if (!saveInterviewData(nextData)) return;

            showInterviewMessage(
                "Your interview questions are ready."
            );

            displayQuestion();

        } catch (error) {
            console.error(error);

            showInterviewMessage(
                "We couldn't generate your questions. Please try again.",
                "error"
            );

        } finally {
            generateQuestionsButton.disabled = false;
            interviewPerson.disabled = false;
            categoryInput.disabled = false;
            questionCountInput.disabled = false;
            interviewArea.inert = false;

            generateQuestionsButton.textContent =
                "Generate Interview Questions";
        }
    }
);

function displayQuestion() {
    interviewArea.replaceChildren();

    const session = interviewData.session;

    if (!session) return;

    const profile = profiles.find(
        person => person.id === session.profileId
    );

    if (!profile) {
        showInterviewMessage(
            "This family profile is no longer available.",
            "error"
        );
        return;
    }

  if (session.index >= session.questions.length) {
    const heading = document.createElement("h3");

    heading.textContent =
        "A story worth remembering.";

    const message = document.createElement("p");

    message.textContent =
        "You have completed this interview. Your saved memories will be here whenever you need them.";

    const viewMemoriesButton = document.createElement("button");

    viewMemoriesButton.type = "button";
    viewMemoriesButton.textContent = "View Saved Memories";

    viewMemoriesButton.addEventListener("click", function () {
        archivePerson.value = session.profileId;
        archiveCategory.value = "";

        renderArchive();

        document.getElementById("archive")
            .scrollIntoView({ behavior: "smooth" });
    });

    interviewArea.append(heading, message, viewMemoriesButton);

    return;
}

    const card = document.createElement("div");
    card.className = "question-card";

    const person = document.createElement("p");
    person.className = "eyebrow";
    person.textContent = "INTERVIEWING " + profile.name;

    const progressText = document.createElement("p");

    progressText.textContent =
        "Question " + (session.index + 1) +
        " of " + session.questions.length;

    const progress = document.createElement("progress");

    progress.max = session.questions.length;
    progress.value = session.index;
    progress.className = "interview-progress";
    progress.setAttribute("aria-label", "Interview progress");

    const question = document.createElement("h3");

    question.textContent =
        session.questions[session.index];

    const answerLabel = document.createElement("label");

    answerLabel.textContent = "Preserve their answer";
    answerLabel.htmlFor = "memory-answer";

    const answer = document.createElement("textarea");

    answer.id = "memory-answer";
    answer.rows = 7;
    answer.placeholder =
        "Take your time. Every little detail matters.";

    answer.value = session.draft || "";

    answer.addEventListener("input", function () {
        saveInterviewData({
            ...interviewData,
            session: {
                ...interviewData.session,
                draft: answer.value
            }
        });
    });

    const saveButton = document.createElement("button");

    saveButton.type = "button";
    saveButton.textContent = "Save & Continue";

   saveButton.addEventListener("click", function () {
    if (!answer.value.trim()) {
        answer.setCustomValidity("Please write an answer before continuing.");
        answer.reportValidity();
        answer.focus();
        return;
    }

    answer.setCustomValidity("");
    saveMemory(answer.value);
});

answer.addEventListener("input", function () {
    answer.setCustomValidity("");
});

    const skipButton = document.createElement("button");

    skipButton.type = "button";
    skipButton.className = "secondary";
    skipButton.textContent = "Skip Question";

    skipButton.addEventListener("click", function () {
        if (
            answer.value.trim() &&
            !window.confirm("Skip this unsaved answer?")
        ) {
            return;
        }

        nextQuestion();
    });

    const actions = document.createElement("div");
    actions.className = "interview-actions";

    actions.append(saveButton, skipButton);

    card.append(
        person,
        progressText,
        progress,
        question,
        answerLabel,
        answer,
        actions
    );

    interviewArea.appendChild(card);
}

function saveMemory(answer) {
    const session = interviewData.session;

    if (
        !session ||
        session.index >= session.questions.length
    ) return;

    if (!profiles.some(p => p.id === session.profileId)) {
        showInterviewMessage(
            "This family profile is no longer available.",
            "error"
        );
        return;
    }

    if (!answer.trim()) {
        showInterviewMessage(
            "Please write an answer before saving.",
            "error"
        );
        return;
    }

    const memory = {
        id: createId(),
        profileId: session.profileId,
        category: session.category,
        question: session.questions[session.index],
        answer: answer.trim(),
        createdAt: new Date().toISOString()
    };

    const nextData = {
        memories: [...interviewData.memories, memory],
        session: {
            ...session,
            index: session.index + 1,
            draft: ""
        }
    };

    if (!saveInterviewData(nextData)) return;

    showInterviewMessage(
        "A little piece of their story has been preserved."
    );

    displayQuestion();
    updateMemoryCounts();
}

function nextQuestion() {
    const session = interviewData.session;

    if (
        !session ||
        session.index >= session.questions.length
    ) return;

    if (!saveInterviewData({
        ...interviewData,
        session: {
            ...session,
            index: session.index + 1,
            draft: ""
        }
    })) return;

    showInterviewMessage("Question skipped.");

    displayQuestion();
}

function updateMemoryCounts() {
    const cards = familyList.querySelectorAll(".profile-card");

    cards.forEach(function (card, index) {
        const profile = profiles[index];

        if (!profile) return;

        const count = interviewData.memories.filter(
            memory => memory.profileId === profile.id
        ).length;

        const label = card.querySelector(".memory-count");

        if (label) {
            label.textContent =
                count + (count === 1
                    ? " memory preserved"
                    : " memories preserved");
        }
    });
}

// Keep memory counts updated when profiles change
const profileObserver = new MutationObserver(
    updateMemoryCounts
);

profileObserver.observe(familyList, {
    childList: true
});

// Restore saved interview after refreshing
if (interviewData.session) {
    const session = interviewData.session;

    if (profiles.some(p => p.id === session.profileId)) {
        interviewPerson.value = session.profileId;
        categoryInput.value = session.category;
        questionCountInput.value = session.questions.length;

        displayQuestion();

        if (session.index < session.questions.length) {
            showInterviewMessage(
                "Welcome back. Continue where you left off."
            );
        }
    }
}

updateMemoryCounts();



// Family Memory Archive

const memoryList = document.getElementById("memory-list");
const archivePerson = document.getElementById("archive-person");
const archiveCategory = document.getElementById("archive-category");
const archiveMessage = document.getElementById("archive-message");

function updateArchiveFilters() {
    const previousValue = archivePerson.value;

    archivePerson.replaceChildren(
        new Option("All family members", "")
    );

    profiles.forEach(function (profile) {
        archivePerson.appendChild(
            new Option(profile.name, profile.id)
        );
    });

    if (profiles.some(p => p.id === previousValue)) {
        archivePerson.value = previousValue;
    }
}

function renderArchive() {
    memoryList.replaceChildren();

    const memories = interviewData.memories.filter(function (memory) {
        return profiles.some(p => p.id === memory.profileId) &&
            (!archivePerson.value ||
                memory.profileId === archivePerson.value) &&
            (!archiveCategory.value ||
                memory.category === archiveCategory.value);
    });

    if (memories.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const heading = document.createElement("h3");
        heading.textContent = "No memories here yet.";

        const text = document.createElement("p");
        text.textContent =
            "Save an interview answer or change your filters to discover more memories.";

        empty.append(heading, text);
        memoryList.appendChild(empty);
        return;
    }

    memories.slice().reverse().forEach(function (memory) {

        const profile = profiles.find(
            p => p.id === memory.profileId
        );

        const card = document.createElement("article");
        card.className = "paper-card memory-card";

        const category = document.createElement("p");
        category.className = "eyebrow";
        category.textContent =
            profile.name + " · " + memory.category;

        const question = document.createElement("h3");
        question.textContent = memory.question;

        const answer = document.createElement("p");
        answer.className = "memory-answer";
        answer.textContent = memory.answer;

        const date = document.createElement("p");
        date.className = "memory-date";
        date.textContent = new Date(
            memory.createdAt
        ).toLocaleDateString();

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "secondary";
        editButton.textContent = "Edit Memory";

        editButton.addEventListener("click", function () {
            editMemory(memory, card);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteMemory(memory.id);
        });

        const actions = document.createElement("div");
        actions.className = "memory-actions";
        actions.append(editButton, deleteButton);

        card.append(
            category,
            question,
            answer,
            date,
            actions
        );

        memoryList.appendChild(card);
    });
}

function editMemory(memory, card) {
    card.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Edit this memory";

    const textarea = document.createElement("textarea");
    textarea.value = memory.answer;
    textarea.rows = 7;
    textarea.setAttribute("aria-label", "Edit memory answer");

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Save Changes";

    saveButton.addEventListener("click", function () {

        if (!textarea.value.trim()) {
            archiveMessage.textContent =
                "A memory cannot be empty.";
            archiveMessage.className = "error-message";
            return;
        }

        const updatedMemories = interviewData.memories.map(
            function (item) {
                return item.id === memory.id
                    ? {
                        ...item,
                        answer: textarea.value.trim()
                    }
                    : item;
            }
        );

        if (!saveInterviewData({
            ...interviewData,
            memories: updatedMemories
        })) {
            archiveMessage.textContent =
                "Your changes could not be saved.";
            archiveMessage.className = "error-message";
            return;
        }

        archiveMessage.textContent = "Memory updated.";
        archiveMessage.className = "success-message";

        renderArchive();
    });

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "secondary";
    cancelButton.textContent = "Cancel";

    cancelButton.addEventListener("click", renderArchive);

    const actions = document.createElement("div");
    actions.className = "memory-actions";
    actions.append(saveButton, cancelButton);

    card.append(heading, textarea, actions);
    textarea.focus();
}

function deleteMemory(id) {
    if (!window.confirm(
        "Are you sure you want to delete this memory?"
    )) return;

    const remainingMemories = interviewData.memories.filter(
        memory => memory.id !== id
    );

    if (!saveInterviewData({
        ...interviewData,
        memories: remainingMemories
    })) {
        archiveMessage.textContent =
            "The memory could not be deleted.";
        archiveMessage.className = "error-message";
        return;
    }

    archiveMessage.textContent = "Memory deleted.";
    archiveMessage.className = "success-message";

    renderArchive();
    updateMemoryCounts();
}

archivePerson.addEventListener("change", renderArchive);
archiveCategory.addEventListener("change", renderArchive);

const archiveObserver = new MutationObserver(function () {
    updateArchiveFilters();
    renderArchive();
});

archiveObserver.observe(familyList, {
    childList: true
});

const interviewObserver = new MutationObserver(function () {
    renderArchive();
});

interviewObserver.observe(interviewArea, {
    childList: true
});

updateArchiveFilters();
renderArchive();


// AI Memoir Generator

const memoirMemories =
    document.getElementById("memoir-memories");

const generateMemoirButton =
    document.getElementById("generate-memoir");

const memoirMessage =
    document.getElementById("memoir-message");

const memoirOutput =
    document.getElementById("memoir-output");

const savedMemoirsContainer =
    document.getElementById("saved-memoirs");

const MEMOIR_KEY = "before-i-forget-memoirs";

let savedMemoirs = loadMemoirs();
let memoirBusy = false;

function loadMemoirs() {
    try {
        const data = JSON.parse(
            localStorage.getItem(MEMOIR_KEY)
        );

        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

function saveMemoirs(nextMemoirs) {
    try {
        localStorage.setItem(
            MEMOIR_KEY,
            JSON.stringify(nextMemoirs)
        );

        savedMemoirs = nextMemoirs;
        return true;

    } catch (error) {
        showMemoirMessage(
            "Your memoir could not be saved.",
            "error"
        );

        return false;
    }
}

function showMemoirMessage(message, type = "success") {
    memoirMessage.textContent = message;
    memoirMessage.className = type + "-message";
}

function renderMemoirMemories() {
    const selectedIds = new Set(
        Array.from(
            memoirMemories.querySelectorAll("input:checked")
        ).map(input => input.value)
    );

    memoirMemories.replaceChildren();

    const memories = interviewData.memories.filter(
        memory => memory.profileId === memoirPerson.value
    );

    if (memories.length === 0) {
        const message = document.createElement("p");

        message.textContent = memoirPerson.value
            ? "Save some memories before creating a memoir."
            : "Select a family member to see their memories.";

        memoirMemories.appendChild(message);
        return;
    }

    const heading = document.createElement("h3");

    heading.textContent = "Choose memories to include";

    memoirMemories.appendChild(heading);

    memories.forEach(function (memory) {

        const label = document.createElement("label");
        label.className = "memoir-memory-option";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.value = memory.id;
        checkbox.checked = selectedIds.has(memory.id);
        checkbox.disabled = memoirBusy;

        const text = document.createElement("span");

        text.textContent =
            memory.category + " — " + memory.answer;

        label.append(checkbox, text);

        memoirMemories.appendChild(label);
    });
}

memoirPerson.addEventListener(
    "change",
    renderMemoirMemories
);

generateMemoirButton.disabled = false;
memoirMessage.textContent = "";

generateMemoirButton.addEventListener(
    "click",
    async function () {

        const profile = profiles.find(
            p => p.id === memoirPerson.value
        );

        if (!profile) {
            showMemoirMessage(
                "Please select a family member.",
                "error"
            );
            return;
        }

        const selectedIds = Array.from(
            memoirMemories.querySelectorAll(
                "input:checked"
            )
        ).map(input => input.value);

        const memories = interviewData.memories.filter(
            memory =>
                memory.profileId === profile.id &&
                selectedIds.includes(memory.id)
        );

        if (memories.length === 0) {
            showMemoirMessage(
                "Please select at least one memory.",
                "error"
            );
            return;
        }

        if (
            memoirOutput.querySelector("textarea") &&
            !window.confirm("Replace your current memoir draft?")
        ) return;

        memoirBusy = true;
        generateMemoirButton.disabled = true;
        memoirPerson.disabled = true;
        memoirMemories.inert = true;
        memoirOutput.inert = true;

        generateMemoirButton.textContent =
            "Writing their story...";

        showMemoirMessage(
            "Bringing these memories together into a story..."
        );

        try {
            const response = await fetch("/api/ask", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    action: "memoir",
                    profile: profile,
                    memories: memories
                })
            });

            if (!response.ok) {
                throw new Error(
                    "AI request failed: " + response.status
                );
            }

            const data = await response.json();

            if (
                typeof data.memoir !== "string" ||
                !data.memoir.trim()
            ) {
                throw new Error("Invalid memoir response.");
            }

            if (!profiles.some(p => p.id === profile.id)) {
                throw new Error("Family profile no longer exists.");
            }

            displayMemoirDraft(
                profile,
                data.memoir,
                selectedIds
            );

            showMemoirMessage(
                "Your memoir draft is ready. Review and edit it before saving."
            );

        } catch (error) {
            console.error(error);

            showMemoirMessage(
                "We couldn't generate your memoir. Please try again.",
                "error"
            );

        } finally {
            memoirBusy = false;
            generateMemoirButton.disabled = false;
            memoirPerson.disabled = false;
            memoirMemories.inert = false;
            memoirOutput.inert = false;

            generateMemoirButton.textContent =
                "Generate Memoir";

            renderMemoirMemories();
        }
    }
);

function displayMemoirDraft(profile, story, memoryIds) {
    memoirOutput.replaceChildren();

    const card = document.createElement("div");
    card.className = "memoir-draft";

    const label = document.createElement("p");
    label.className = "eyebrow";
    label.textContent = "AI-GENERATED DRAFT";

    const heading = document.createElement("h3");
    heading.textContent = profile.name + "'s Story";

    const note = document.createElement("p");

    note.textContent =
        "Review this story carefully. You can change anything that does not accurately reflect their memories.";

    const textarea = document.createElement("textarea");

    textarea.rows = 14;
    textarea.value = story;
    textarea.setAttribute("aria-label", "Edit memoir draft");

    const saveButton = document.createElement("button");

    saveButton.type = "button";
    saveButton.textContent = "Save Memoir";

    saveButton.addEventListener("click", function () {

        if (!textarea.value.trim()) {
            showMemoirMessage(
                "Your memoir cannot be empty.",
                "error"
            );
            return;
        }

        if (!profiles.some(p => p.id === profile.id)) {
            showMemoirMessage(
                "This family profile no longer exists.",
                "error"
            );
            return;
        }

        const memoir = {
            id: createId(),
            profileId: profile.id,
            title: profile.name + "'s Story",
            story: textarea.value.trim(),
            memoryIds: memoryIds,
            createdAt: new Date().toISOString()
        };

        if (!saveMemoirs([...savedMemoirs, memoir])) {
            return;
        }

        memoirOutput.replaceChildren();

        showMemoirMessage(
            "Their story has been preserved."
        );

        renderSavedMemoirs();
    });

    card.append(
        label,
        heading,
        note,
        textarea,
        saveButton
    );

    memoirOutput.appendChild(card);
}

function renderSavedMemoirs() {
    savedMemoirsContainer.replaceChildren();

    const heading = document.createElement("h3");

    heading.textContent = "Your Preserved Stories";

    savedMemoirsContainer.appendChild(heading);

    const availableMemoirs = savedMemoirs.filter(
        memoir => profiles.some(
            p => p.id === memoir.profileId
        )
    );

    if (availableMemoirs.length === 0) {
        const message = document.createElement("p");

        message.textContent =
            "Your saved memoirs will appear here.";

        savedMemoirsContainer.appendChild(message);
        return;
    }

    availableMemoirs.slice().reverse().forEach(
        function (memoir) {

            const card = document.createElement("article");
            card.className = "paper-card saved-memoir";

            const label = document.createElement("p");
            label.className = "eyebrow";
            label.textContent = "PRESERVED STORY · AI-ASSISTED";

            const title = document.createElement("h3");
            title.textContent = memoir.title;

            const story = document.createElement("p");
            story.className = "memoir-story";
            story.textContent = memoir.story;

            const date = document.createElement("p");
            date.className = "memory-date";

            date.textContent = new Date(
                memoir.createdAt
            ).toLocaleDateString();

            const deleteButton =
                document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "delete-button";
            deleteButton.textContent = "Delete Memoir";

            deleteButton.addEventListener(
                "click",
                function () {

                    if (!window.confirm(
                        "Are you sure you want to delete this memoir?"
                    )) return;

                    if (!saveMemoirs(
                        savedMemoirs.filter(
                            item => item.id !== memoir.id
                        )
                    )) return;

                    renderSavedMemoirs();

                    showMemoirMessage("Memoir deleted.");
                }
            );

            card.append(
                label,
                title,
                story,
                date,
                deleteButton
            );

            savedMemoirsContainer.appendChild(card);
        }
    );
}

const memoirArchiveObserver = new MutationObserver(
    renderMemoirMemories
);

memoirArchiveObserver.observe(memoryList, {
    childList: true
});

const memoirProfileObserver = new MutationObserver(
    function () {
        renderMemoirMemories();
        renderSavedMemoirs();
    }
);

memoirProfileObserver.observe(familyList, {
    childList: true
});

renderMemoirMemories();
renderSavedMemoirs();
