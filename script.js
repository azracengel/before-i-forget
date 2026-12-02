
"use strict";

// Before I Forget
// AI Family Memory Archive

const profileForm = document.getElementById("profile-form");
const profileMessage = document.getElementById("profile-message");

profileForm.addEventListener("submit", function (event) {
    event.preventDefault();

    profileMessage.textContent =
        "Profile saving will be available in the next version.";
});
