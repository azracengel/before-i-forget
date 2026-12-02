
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
    const profile = profiles.find(function (item) {
        return item.id === id;
    });

    if (!profile) {
        return;
    }

    const confirmed = window.confirm(
        "Are you sure you want to delete " +
        profile.name + "'s profile?"
    );

    if (!confirmed) {
        return;
    }

    const nextProfiles = profiles.filter(function (item) {
        return item.id !== id;
    });

    if (!saveProfiles(nextProfiles)) {
        return;
    }

    if (editingId === id) {
        resetForm();
    }

    renderProfiles();
    showMessage("Family member deleted.");
}

// Initialize application
renderProfiles();


// AI Interview Functionality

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

let currentQuestions = [];

generateQuestionsButton.disabled = false;
interviewMessage.textContent = "";

generateQuestionsButton.addEventListener(
    "click",
    async function () {

        const profile = profiles.find(
            person => person.id === interviewPerson.value
        );

        if (!profile) {
            interviewMessage.textContent =
                "Please select a family member first.";

            interviewMessage.className = "error-message";
            return;
        }

        generateQuestionsButton.disabled = true;

        generateQuestionsButton.textContent =
            "Preparing your questions...";

        interviewMessage.className = "";

        interviewMessage.textContent =
            "Finding meaningful questions for " +
            profile.name + "...";

        try {
            const response = await fetch("/api/ask", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    action: "questions",
                    profile: profile,
                    category: categoryInput.value,
                    count: Number(questionCountInput.value),
                    previousQuestions: currentQuestions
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
                data.questions.length !==
                    Number(questionCountInput.value) ||
                !data.questions.every(
                    q => typeof q === "string" && q.trim()
                )
            ) {
                throw new Error("Invalid AI response.");
            }

            currentQuestions = data.questions;

            interviewMessage.textContent =
                "Your interview questions are ready.";

            interviewMessage.className = "success-message";

            displayQuestions();

        } catch (error) {
            console.error(error);

            interviewMessage.textContent =
                "We couldn't generate your questions. Please try again.";

            interviewMessage.className = "error-message";

        } finally {
            generateQuestionsButton.disabled = false;

            generateQuestionsButton.textContent =
                "Generate Interview Questions";
        }
    }
);

function displayQuestions() {
    interviewArea.replaceChildren();

    const heading = document.createElement("h3");

    heading.textContent =
        "A conversation worth remembering";

    interviewArea.appendChild(heading);

    currentQuestions.forEach(function (question, index) {

        const card = document.createElement("div");
        card.className = "question-card";

        const number = document.createElement("p");
        number.className = "eyebrow";
        number.textContent = "QUESTION " + (index + 1);

        const text = document.createElement("h3");
        text.textContent = question;

        card.append(number, text);
        interviewArea.appendChild(card);
    });
}
