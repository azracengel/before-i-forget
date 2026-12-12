
"use strict";

// Before I Forget — AI Family Memory Archive

const STORAGE_KEY = "before-i-forget-profiles";

const profileForm = document.getElementById("profile-form");
const profileMessage = document.getElementById("profile-message");
const familyList = document.getElementById("family-list");

const nameInput = document.getElementById("name");
const relationshipInput = document.getElementById("relationship");
const backgroundInput = document.getElementById("background");
const profilePhotoInput = document.getElementById("profile-photo");
const profilePhotoMessage = document.getElementById("profile-photo-message");
const profilePhotoPreview = document.getElementById("profile-photo-preview");
const removeProfilePhotoButton =
    document.getElementById("remove-profile-photo");
const previewDialog = document.getElementById("photo-preview-dialog");
const previewDialogImage = document.getElementById("photo-preview-image");
const previewDialogCaption = document.getElementById("photo-preview-caption");

const interviewPerson = document.getElementById("interview-person");
const memoirPerson = document.getElementById("memoir-person");

let editingId = null;
let profiles = loadProfiles();
let selectedProfilePhoto = null;
let removeCurrentProfilePhoto = false;
let profilePreviewUrl = null;
let modalPreviewUrl = null;
const profileCardPhotoUrls = new Set();
const memoryPhotoUrls = new Set();

function revokePhotoUrls(urls) {
    urls.forEach(function (url) {
        URL.revokeObjectURL(url);
    });
    urls.clear();
}

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

function validatePhotoFile(file) {
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
        return "Choose a JPEG, PNG, or WebP photograph.";
    }

    if (file.size > MAX_PHOTO_SIZE) {
        return "Each photograph must be 5 MiB or smaller.";
    }

    return "";
}

function setProfilePhotoMessage(message, type = "success") {
    profilePhotoMessage.textContent = message;
    profilePhotoMessage.className = message ? type + "-message" : "";
}

function showPhotoPreview(blob, caption) {
    if (modalPreviewUrl) {
        URL.revokeObjectURL(modalPreviewUrl);
    }

    modalPreviewUrl = URL.createObjectURL(blob);
    previewDialogImage.src = modalPreviewUrl;
    previewDialogImage.alt = caption;
    previewDialogCaption.textContent = caption;
    previewDialog.showModal();
}

previewDialog.addEventListener("close", function () {
    if (modalPreviewUrl) {
        URL.revokeObjectURL(modalPreviewUrl);
        modalPreviewUrl = null;
    }
    previewDialogImage.removeAttribute("src");
});

function displayProfilePhotoPreview(blob, caption) {
    if (profilePreviewUrl) {
        URL.revokeObjectURL(profilePreviewUrl);
    }

    profilePreviewUrl = URL.createObjectURL(blob);
    const image = profilePhotoPreview.querySelector("img");
    image.src = profilePreviewUrl;
    image.alt = caption;
    profilePhotoPreview.querySelector("p").textContent = caption;
    profilePhotoPreview.hidden = false;
    removeProfilePhotoButton.hidden = false;
}

function clearProfilePhotoPreview() {
    if (profilePreviewUrl) {
        URL.revokeObjectURL(profilePreviewUrl);
        profilePreviewUrl = null;
    }

    const image = profilePhotoPreview.querySelector("img");
    image.removeAttribute("src");
    profilePhotoPreview.hidden = true;
    removeProfilePhotoButton.hidden = true;
}

profilePhotoInput.addEventListener("change", function () {
    const file = profilePhotoInput.files[0];
    if (!file) return;

    const validationMessage = validatePhotoFile(file);

    if (validationMessage) {
        selectedProfilePhoto = null;
        profilePhotoInput.value = "";
        const savedProfile = profiles.find(
            profile => profile.id === editingId
        );

        if (savedProfile?.photoId && !removeCurrentProfilePhoto) {
            PhotoStorage.get(savedProfile.photoId).then(function (photo) {
                if (photo) {
                    displayProfilePhotoPreview(
                        photo.blob,
                        "Current profile photograph"
                    );
                }
            }).catch(console.error);
        } else {
            clearProfilePhotoPreview();
        }
        setProfilePhotoMessage(validationMessage, "error");
        return;
    }

    selectedProfilePhoto = file;
    removeCurrentProfilePhoto = false;
    setProfilePhotoMessage("Photograph ready to save.");
    displayProfilePhotoPreview(file, "Profile photograph preview");
});

removeProfilePhotoButton.addEventListener("click", function () {
    selectedProfilePhoto = null;
    removeCurrentProfilePhoto = true;
    profilePhotoInput.value = "";
    clearProfilePhotoPreview();
    setProfilePhotoMessage("The profile photograph will be removed when you save.");
});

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
profileForm.addEventListener("submit", async function (event) {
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

    const wasEditing = editingId !== null;
    const previousProfile = profiles.find(
        profile => profile.id === editingId
    );
    const profileId = wasEditing ? editingId : createId();
    const previousPhotoId = previousProfile?.photoId || null;
    let photoId = previousPhotoId;
    let newlySavedPhotoId = null;
    let photoCleanupWarning = false;
    const submitButton = profileForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;

    try {
        if (removeCurrentProfilePhoto) {
            photoId = null;
        } else if (selectedProfilePhoto) {
            photoId = await PhotoStorage.save(
                selectedProfilePhoto,
                "profile",
                profileId
            );
            newlySavedPhotoId = photoId;
        }

        const updatedProfile = {
            ...(previousProfile || {}),
            id: profileId,
            name,
            relationship,
            background,
            createdAt: previousProfile?.createdAt || new Date().toISOString()
        };

        if (photoId) {
            updatedProfile.photoId = photoId;
        } else {
            delete updatedProfile.photoId;
        }

        const nextProfiles = wasEditing
            ? profiles.map(profile =>
                profile.id === profileId ? updatedProfile : profile
            )
            : [...profiles, updatedProfile];

        if (!saveProfiles(nextProfiles)) {
            if (newlySavedPhotoId) {
                await PhotoStorage.remove(newlySavedPhotoId).catch(console.error);
            }
            return;
        }

        if (previousPhotoId && previousPhotoId !== photoId) {
            try {
                await PhotoStorage.remove(previousPhotoId);
            } catch (error) {
                console.error("Could not remove the previous profile photo:", error);
                photoCleanupWarning = true;
            }
        }

        resetForm();
        renderProfiles();

        showMessage(
            photoCleanupWarning
                ? "Profile saved, but the previous photo file could not be removed."
                : wasEditing
                    ? "Family member updated successfully."
                    : name + "'s story begins here.",
            photoCleanupWarning ? "error" : "success"
        );
    } catch (error) {
        console.error("Could not save profile photograph:", error);
        setProfilePhotoMessage(
            "The photograph could not be saved. Your family member details were not changed.",
            "error"
        );
    } finally {
        submitButton.disabled = false;
    }
});

// Reset profile form
function resetForm() {
    profileForm.reset();
    editingId = null;
    selectedProfilePhoto = null;
    removeCurrentProfilePhoto = false;
    clearProfilePhotoPreview();
    setProfilePhotoMessage("");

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
    revokePhotoUrls(profileCardPhotoUrls);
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

        const portrait = document.createElement("div");
        portrait.className = "profile-portrait";

        const initials = document.createElement("div");
        initials.className = "profile-initials";
        initials.textContent = profile.name
            .split(/\s+/)
            .map(word => word.charAt(0))
            .slice(0, 2)
            .join("")
            .toUpperCase();

        const portraitImage = document.createElement("img");
        portraitImage.alt = profile.name + " profile photograph";
        portraitImage.hidden = true;

        const previewButton = document.createElement("button");
        previewButton.type = "button";
        previewButton.textContent = "Preview " + profile.name + "'s photograph";
        previewButton.hidden = true;

        portrait.append(initials, portraitImage, previewButton);

        if (profile.photoId) {
            PhotoStorage.get(profile.photoId).then(function (photo) {
                if (!photo || !card.isConnected) return;

                const photoUrl = URL.createObjectURL(photo.blob);
                profileCardPhotoUrls.add(photoUrl);
                portraitImage.src = photoUrl;
                portraitImage.hidden = false;
                initials.hidden = true;
                previewButton.hidden = false;
                previewButton.addEventListener("click", function () {
                    showPhotoPreview(
                        photo.blob,
                        profile.name + " profile photograph"
                    );
                });
            }).catch(function (error) {
                console.error("Could not load profile photograph:", error);
            });
        }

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
            portrait,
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
async function editProfile(id) {
    const profile = profiles.find(function (item) {
        return item.id === id;
    });

    if (!profile) {
        return;
    }

    editingId = id;
    selectedProfilePhoto = null;
    removeCurrentProfilePhoto = false;
    profilePhotoInput.value = "";
    clearProfilePhotoPreview();
    setProfilePhotoMessage("");

    nameInput.value = profile.name;
    relationshipInput.value = profile.relationship;
    backgroundInput.value = profile.background;

    if (profile.photoId) {
        try {
            const photo = await PhotoStorage.get(profile.photoId);

            if (photo) {
                displayProfilePhotoPreview(
                    photo.blob,
                    "Current profile photograph"
                );
            } else {
                setProfilePhotoMessage(
                    "The saved profile photograph is unavailable. You can choose a replacement or remove it.",
                    "error"
                );
                removeProfilePhotoButton.hidden = false;
            }
        } catch (error) {
            console.error("Could not load profile photograph:", error);
            setProfilePhotoMessage(
                "The profile photograph could not be opened.",
                "error"
            );
        }
    }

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
async function deleteProfile(id) {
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

    const ownedPhotoIds = [
        profile.photoId,
        ...interviewData.memories
            .filter(memory => memory.profileId === id)
            .flatMap(memory => memory.photoIds || [])
    ].filter(Boolean);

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

    const photoCleanup = await Promise.allSettled(
        ownedPhotoIds.map(photoId => PhotoStorage.remove(photoId))
    );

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
        photoCleanup.some(result => result.status === "rejected")
            ? "Family member and stories deleted, but some photo files could not be removed."
            : "Family member and associated stories deleted."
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
                    profile: {
                        name: profile.name,
                        relationship: profile.relationship,
                        background: profile.background
                    },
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

async function saveMemoryPhotos(memoryId, files, replaceIndex = null) {
    const selectedFiles = Array.from(files);
    if (selectedFiles.length === 0) return;

    const invalidFile = selectedFiles.find(file => validatePhotoFile(file));

    if (invalidFile) {
        archiveMessage.textContent = validatePhotoFile(invalidFile);
        archiveMessage.className = "error-message";
        return;
    }

    const memory = interviewData.memories.find(item => item.id === memoryId);
    if (!memory) return;

    const savedPhotoIds = [];
    let photoCleanupWarning = false;

    try {
        for (const file of selectedFiles) {
            savedPhotoIds.push(
                await PhotoStorage.save(file, "memory", memoryId)
            );
        }

        const currentPhotoIds = memory.photoIds || [];
        const nextPhotoIds = replaceIndex === null
            ? [...currentPhotoIds, ...savedPhotoIds]
            : currentPhotoIds.map((photoId, index) =>
                index === replaceIndex ? savedPhotoIds[0] : photoId
            );

        const updatedMemories = interviewData.memories.map(item =>
            item.id === memoryId
                ? { ...item, photoIds: nextPhotoIds }
                : item
        );

        if (!saveInterviewData({
            ...interviewData,
            memories: updatedMemories
        })) {
            await Promise.allSettled(
                savedPhotoIds.map(photoId => PhotoStorage.remove(photoId))
            );
            archiveMessage.textContent = "The photographs could not be attached.";
            archiveMessage.className = "error-message";
            return;
        }

        if (replaceIndex !== null && currentPhotoIds[replaceIndex]) {
            try {
                await PhotoStorage.remove(currentPhotoIds[replaceIndex]);
            } catch (error) {
                console.error("Could not remove the replaced photograph:", error);
                photoCleanupWarning = true;
            }
        }

        archiveMessage.textContent = photoCleanupWarning
            ? "Photographs saved, but the replaced file could not be removed."
            : "Photographs saved with this memory.";
        archiveMessage.className = photoCleanupWarning
            ? "error-message"
            : "success-message";
        renderArchive();
    } catch (error) {
        console.error("Could not save memory photographs:", error);
        await Promise.allSettled(
            savedPhotoIds.map(photoId => PhotoStorage.remove(photoId))
        );
        archiveMessage.textContent =
            "The photographs could not be saved. Your memory is unchanged.";
        archiveMessage.className = "error-message";
    }
}

async function removeMemoryPhoto(memoryId, photoId) {
    if (!window.confirm("Remove this photograph from the memory?")) return;

    const memory = interviewData.memories.find(item => item.id === memoryId);
    if (!memory) return;

    const nextPhotoIds = (memory.photoIds || []).filter(
        savedId => savedId !== photoId
    );
    const updatedMemories = interviewData.memories.map(item =>
        item.id === memoryId
            ? { ...item, photoIds: nextPhotoIds }
            : item
    );

    if (!saveInterviewData({
        ...interviewData,
        memories: updatedMemories
    })) {
        archiveMessage.textContent = "The photograph could not be removed.";
        archiveMessage.className = "error-message";
        return;
    }

    try {
        await PhotoStorage.remove(photoId);
        archiveMessage.textContent = "Photograph removed.";
        archiveMessage.className = "success-message";
    } catch (error) {
        console.error("Could not remove photo file:", error);
        archiveMessage.textContent =
            "The photograph was detached, but its file could not be removed.";
        archiveMessage.className = "error-message";
    }

    renderArchive();
}

async function downloadMemoryPhoto(photoId) {
    try {
        const photo = await PhotoStorage.get(photoId);
        if (!photo) throw new Error("Photograph is unavailable.");

        const downloadUrl = URL.createObjectURL(photo.blob);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = photo.name || "family-photograph";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () {
            URL.revokeObjectURL(downloadUrl);
        }, 1000);
    } catch (error) {
        console.error("Could not download photograph:", error);
        archiveMessage.textContent =
            "This photograph is unavailable for download.";
        archiveMessage.className = "error-message";
    }
}

function renderMemoryPhotos(memory, section) {
    const heading = document.createElement("h4");
    heading.textContent = "Photographs";

    const gallery = document.createElement("div");
    gallery.className = "photo-gallery";

    const photoIds = memory.photoIds || [];

    if (photoIds.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No photographs attached yet.";
        gallery.appendChild(emptyMessage);
    }

    photoIds.forEach(function (photoId, index) {
        const item = document.createElement("div");
        item.className = "photo-item";

        const previewButton = document.createElement("button");
        previewButton.type = "button";
        previewButton.className = "photo-preview-button";
        previewButton.setAttribute(
            "aria-label",
            "Preview photograph " + (index + 1) + " for this memory"
        );

        const image = document.createElement("img");
        image.alt = "Memory photograph " + (index + 1);
        image.hidden = true;

        const unavailable = document.createElement("span");
        unavailable.className = "photo-unavailable";
        unavailable.textContent = "Photograph unavailable";

        previewButton.append(image, unavailable);

        const actions = document.createElement("div");
        actions.className = "photo-item-actions";

        const downloadButton = document.createElement("button");
        downloadButton.type = "button";
        downloadButton.className = "secondary";
        downloadButton.textContent = "Download";
        downloadButton.disabled = true;
        downloadButton.addEventListener("click", function () {
            downloadMemoryPhoto(photoId);
        });

        const replaceLabel = document.createElement("label");
        replaceLabel.className = "photo-replace-label";
        replaceLabel.textContent = "Replace";

        const replaceInput = document.createElement("input");
        replaceInput.type = "file";
        replaceInput.accept = "image/jpeg,image/png,image/webp";
        replaceInput.setAttribute("aria-label", "Replace photograph " + (index + 1));
        replaceInput.addEventListener("change", function () {
            if (replaceInput.files.length) {
                saveMemoryPhotos(memory.id, replaceInput.files, index);
            }
            replaceInput.value = "";
        });
        replaceLabel.appendChild(replaceInput);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "delete-button";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", function () {
            removeMemoryPhoto(memory.id, photoId);
        });

        actions.append(downloadButton, replaceLabel, removeButton);
        item.append(previewButton, actions);
        gallery.appendChild(item);

        PhotoStorage.get(photoId).then(function (photo) {
            if (!photo || !item.isConnected) return;

            const photoUrl = URL.createObjectURL(photo.blob);
            memoryPhotoUrls.add(photoUrl);
            image.src = photoUrl;
            image.hidden = false;
            unavailable.hidden = true;
            downloadButton.disabled = false;
            previewButton.addEventListener("click", function () {
                showPhotoPreview(
                    photo.blob,
                    "Photograph " + (index + 1) + " attached to this memory"
                );
            });
        }).catch(function (error) {
            console.error("Could not load memory photograph:", error);
        });
    });

    const addControl = document.createElement("div");
    addControl.className = "photo-add-control";

    const addLabel = document.createElement("label");
    addLabel.textContent = "Add photographs";

    const addInput = document.createElement("input");
    addInput.type = "file";
    addInput.multiple = true;
    addInput.accept = "image/jpeg,image/png,image/webp";
    addInput.setAttribute("aria-label", "Add photographs to this memory");
    addInput.addEventListener("change", function () {
        if (addInput.files.length) {
            saveMemoryPhotos(memory.id, addInput.files);
        }
        addInput.value = "";
    });
    addLabel.appendChild(addInput);
    addControl.appendChild(addLabel);

    section.replaceChildren(heading, gallery, addControl);
}

function renderArchive() {
    revokePhotoUrls(memoryPhotoUrls);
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

        const photoSection = document.createElement("section");
        photoSection.className = "memory-photos";
        renderMemoryPhotos(memory, photoSection);

        card.append(
            category,
            question,
            answer,
            photoSection,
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

async function deleteMemory(id) {
    if (!window.confirm(
        "Are you sure you want to delete this memory?"
    )) return;

    const memory = interviewData.memories.find(item => item.id === id);
    const photoIds = memory?.photoIds || [];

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

    const cleanupResults = await Promise.allSettled(
        photoIds.map(photoId => PhotoStorage.remove(photoId))
    );

    archiveMessage.textContent = cleanupResults.some(
        result => result.status === "rejected"
    )
        ? "Memory deleted, but some photo files could not be removed."
        : "Memory deleted.";
    archiveMessage.className = cleanupResults.some(
        result => result.status === "rejected"
    ) ? "error-message" : "success-message";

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

function convertPhotoForPdf(blob) {
    return new Promise(function (resolve, reject) {
        const objectUrl = URL.createObjectURL(blob);
        const image = new Image();

        image.onload = function () {
            try {
                const maxDimension = 1800;
                const scale = Math.min(
                    1,
                    maxDimension / Math.max(image.naturalWidth, image.naturalHeight)
                );
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

                const context = canvas.getContext("2d");
                if (!context) throw new Error("Could not prepare a photograph.");

                context.fillStyle = "#FFFFFF";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);

                resolve({
                    data: canvas.toDataURL("image/jpeg", 0.9),
                    width: canvas.width,
                    height: canvas.height
                });
            } catch (error) {
                reject(error);
            } finally {
                URL.revokeObjectURL(objectUrl);
            }
        };

        image.onerror = function () {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Could not read a photograph."));
        };

        image.src = objectUrl;
    });
}

async function collectMemoirPdfPhotos(profile, memoryIds) {
    const result = {
        profilePhoto: null,
        memoryPhotos: [],
        missingCount: 0
    };

    async function readPhoto(photoId) {
        try {
            const photo = await PhotoStorage.get(photoId);
            if (!photo) {
                result.missingCount += 1;
                return null;
            }
            return await convertPhotoForPdf(photo.blob);
        } catch (error) {
            console.error("Could not prepare a memoir photo:", error);
            result.missingCount += 1;
            return null;
        }
    }

    if (profile.photoId) {
        result.profilePhoto = await readPhoto(profile.photoId);
    }

    const selectedMemories = interviewData.memories.filter(
        memory => memory.profileId === profile.id &&
            (memoryIds || []).includes(memory.id)
    );

    for (const memory of selectedMemories) {
        for (const photoId of memory.photoIds || []) {
            const photo = await readPhoto(photoId);
            if (photo) {
                result.memoryPhotos.push({
                    image: photo,
                    caption: memory.category + " — " + memory.question
                });
            }
        }
    }

    return result;
}

function drawMemoirPdfPageFrame(document) {
    const pageWidth = document.internal.pageSize.getWidth();
    const pageHeight = document.internal.pageSize.getHeight();

    document.setFillColor(248, 244, 235);
    document.rect(0, 0, pageWidth, pageHeight, "F");
    document.setTextColor(114, 47, 55);
    document.setFont("times", "bold");
    document.setFontSize(14);
    document.text("BEFORE I FORGET", 20, 19);
    document.setDrawColor(216, 205, 189);
    document.setLineWidth(0.5);
    document.line(20, 25, pageWidth - 20, 25);

    return 35;
}

function addMemoirPdfPage(document) {
    document.addPage();
    return drawMemoirPdfPageFrame(document);
}

function addMemoirPdfStory(document, story, startingY, contentWidth) {
    const margin = 20;
    const pageHeight = document.internal.pageSize.getHeight();
    const bottom = pageHeight - 22;
    const lineHeight = 6;
    let y = startingY;

    document.setFont("times", "normal");
    document.setFontSize(12);
    document.setTextColor(56, 44, 38);

    String(story).replace(/\r/g, "").split("\n").forEach(function (paragraph) {
        if (!paragraph.trim()) {
            y += 3;
            return;
        }

        const lines = document.splitTextToSize(paragraph, contentWidth);

        lines.forEach(function (line) {
            if (y + lineHeight > bottom) {
                y = addMemoirPdfPage(document);
                document.setFont("times", "normal");
                document.setFontSize(12);
                document.setTextColor(56, 44, 38);
            }

            document.text(line, margin, y);
            y += lineHeight;
        });

        y += 2;
    });

    return y;
}

function addMemoirPdfImage(document, image, x, y, maxWidth, maxHeight) {
    const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
    const width = image.width * scale;
    const height = image.height * scale;

    document.addImage(
        image.data,
        "JPEG",
        x + (maxWidth - width) / 2,
        y + (maxHeight - height) / 2,
        width,
        height
    );

    return { width: width, height: height };
}

async function downloadMemoirPdf(profileId, story, memoryIds, button) {
    const originalLabel = button.textContent;
    button.disabled = true;
    button.textContent = "Preparing PDF...";
    showMemoirMessage("Preparing your memoir PDF...");

    try {
        const PDF = window.jspdf && window.jspdf.jsPDF;
        if (!PDF) throw new Error("PDF_LIBRARY_UNAVAILABLE");

        const profile = profiles.find(item => item.id === profileId);
        if (!profile) throw new Error("This family profile is no longer available.");

        const photos = await collectMemoirPdfPhotos(profile, memoryIds);
        const document = new PDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4"
        });
        const pageWidth = document.internal.pageSize.getWidth();
        const margin = 20;
        const contentWidth = pageWidth - margin * 2;
        let y = drawMemoirPdfPageFrame(document);

        document.setFont("times", "italic");
        document.setFontSize(10);
        document.setTextColor(120, 104, 93);
        document.text("FAMILY MEMOIR", margin, y);
        y += 9;

        const titleWidth = photos.profilePhoto
            ? contentWidth - 54
            : contentWidth;
        document.setFont("times", "bold");
        document.setFontSize(24);
        document.setTextColor(114, 47, 55);
        const titleLines = document.splitTextToSize(profile.name, titleWidth);
        document.text(titleLines, margin, y);
        y += titleLines.length * 10 + 3;

        if (profile.relationship) {
            document.setFont("times", "italic");
            document.setFontSize(12);
            document.setTextColor(120, 104, 93);
            document.text(profile.relationship, margin, y);
            y += 8;
        }

        if (photos.profilePhoto) {
            addMemoirPdfImage(
                document,
                photos.profilePhoto,
                pageWidth - margin - 44,
                34,
                44,
                48
            );
            y = Math.max(y, 88);
        }

        document.setDrawColor(216, 205, 189);
        document.line(margin, y, pageWidth - margin, y);
        y += 10;

        document.setFont("times", "bold");
        document.setFontSize(16);
        document.setTextColor(114, 47, 55);
        document.text("Memoir", margin, y);
        y += 8;

        y = addMemoirPdfStory(document, story, y, contentWidth);

        if (photos.memoryPhotos.length) {
            y = addMemoirPdfPage(document);
            document.setFont("times", "bold");
            document.setFontSize(17);
            document.setTextColor(114, 47, 55);
            document.text("Photographs from preserved memories", margin, y);
            y += 12;

            for (const memoryPhoto of photos.memoryPhotos) {
                const captionLines = document.splitTextToSize(
                    memoryPhoto.caption,
                    contentWidth
                );
                const estimatedImageHeight = 185;

                if (y + captionLines.length * 5 + estimatedImageHeight > 275) {
                    y = addMemoirPdfPage(document);
                }

                document.setFont("times", "italic");
                document.setFontSize(10);
                document.setTextColor(56, 44, 38);
                document.text(captionLines, margin, y);
                y += captionLines.length * 5 + 4;

                const dimensions = addMemoirPdfImage(
                    document,
                    memoryPhoto.image,
                    margin,
                    y,
                    contentWidth,
                    185
                );
                y += dimensions.height + 10;
            }
        }

        const closingLine = "Every life has a story worth remembering.";
        if (y + 14 > document.internal.pageSize.getHeight() - 18) {
            y = addMemoirPdfPage(document);
        }

        document.setFont("times", "italic");
        document.setFontSize(15);
        document.setTextColor(114, 47, 55);
        document.text(closingLine, margin, y + 4);

        const pageCount = document.internal.getNumberOfPages();
        for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
            document.setPage(pageNumber);
            document.setFont("times", "normal");
            document.setFontSize(9);
            document.setTextColor(120, 104, 93);
            document.text(
                pageNumber + " / " + pageCount,
                pageWidth - margin,
                document.internal.pageSize.getHeight() - 10,
                { align: "right" }
            );
        }

        const safeName = profile.name
            .replace(/[\\/:*?"<>|]+/g, "")
            .trim() || "family";
        document.save(safeName + "-memoir.pdf");

        showMemoirMessage(
            photos.missingCount
                ? "PDF downloaded. " + photos.missingCount + " unavailable photo(s) were omitted."
                : "PDF downloaded."
        );
    } catch (error) {
        console.error("Could not create memoir PDF:", error);
        showMemoirMessage(
            error.message === "PDF_LIBRARY_UNAVAILABLE"
                ? "PDF download is unavailable. Check your connection and try again."
                : "We couldn't create the PDF. Your memoir and photos are unchanged.",
            "error"
        );
    } finally {
        button.disabled = false;
        button.textContent = originalLabel;
    }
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
                    profile: { name: profile.name },
                    memories: memories.map(memory => ({
                        category: memory.category,
                        question: memory.question,
                        answer: memory.answer,
                        createdAt: memory.createdAt
                    }))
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

    const downloadButton = document.createElement("button");
    downloadButton.type = "button";
    downloadButton.className = "secondary";
    downloadButton.textContent = "Download PDF";
    downloadButton.addEventListener("click", function () {
        downloadMemoirPdf(
            profile.id,
            textarea.value,
            memoryIds,
            downloadButton
        );
    });

    const actions = document.createElement("div");
    actions.className = "memoir-download-actions";
    actions.append(downloadButton, saveButton);

    card.append(
        label,
        heading,
        note,
        textarea,
        actions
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

            const downloadButton = document.createElement("button");
            downloadButton.type = "button";
            downloadButton.className = "secondary";
            downloadButton.textContent = "Download PDF";
            downloadButton.addEventListener("click", function () {
                downloadMemoirPdf(
                    memoir.profileId,
                    memoir.story,
                    memoir.memoryIds || [],
                    downloadButton
                );
            });

            const actions = document.createElement("div");
            actions.className = "saved-memoir-actions";
            actions.append(downloadButton, deleteButton);

            card.append(
                label,
                title,
                story,
                date,
                actions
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
