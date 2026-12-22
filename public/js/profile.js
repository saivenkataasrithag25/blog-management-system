// ========================================
// BLOGIFY - PROFILE JAVASCRIPT
// ========================================

const API_URL = "/api/profile";
const BLOG_API_URL = "/api/blogs";

const token = localStorage.getItem("blogifyToken");

// DOM Elements
const profileForm = document.getElementById("profileForm");

const profileImage = document.getElementById("profileImage");
const profileImageInput = document.getElementById("profileImageInput");

const displayUsername = document.getElementById("displayUsername");
const displayEmail = document.getElementById("displayEmail");
const displayRole = document.getElementById("displayRole");

const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const bioInput = document.getElementById("bio");

const accountId = document.getElementById("accountId");
const accountRole = document.getElementById("accountRole");
const createdAt = document.getElementById("createdAt");

const profileMessage = document.getElementById("profileMessage");
const saveProfileBtn = document.getElementById("saveProfileBtn");

const publishedBlogs = document.getElementById("publishedBlogs");

let originalProfile = null;

function isValidProfileImagePath(imagePath) {
    return (
        typeof imagePath === "string" &&
        /^\/uploads\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(imagePath)
    );
}

// ========================================
// CHECK LOGIN
// ========================================

if (!token) {
    alert("Please login to view your profile.");
    window.location.href = "login.html";
}


// ========================================
// LOAD PROFILE
// ========================================

async function loadProfile() {
    try {
        const response = await fetch(`${API_URL}/me`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load profile.");
        }

        const user = data.profile;

        originalProfile = user;

        // Display profile information
        displayUsername.textContent = user.username;
        displayEmail.textContent = user.email;
        displayRole.textContent = user.role;

        // Fill form
        usernameInput.value = user.username;
        emailInput.value = user.email;
        bioInput.value = user.bio || "";

        // Account information
        accountId.textContent = user.user_id;
        accountRole.textContent = user.role;

        createdAt.textContent = user.created_at
            ? new Date(user.created_at).toLocaleDateString()
            : "Not available";

        // Profile image
        if (isValidProfileImagePath(user.profile_image)) {
            profileImage.src = user.profile_image;
        } else {
            profileImage.src = "images/default-avatar.svg";
        }

        // Update navbar username
        const navUserName = document.getElementById("navUserName");

        if (navUserName) {
            navUserName.textContent = user.username;
        }

    } catch (error) {
        console.error("Profile Loading Error:", error);

        profileMessage.textContent = error.message;
        profileMessage.style.color = "red";
    }
}


// ========================================
// PROFILE IMAGE PREVIEW
// ========================================

let previewImageURL = null;

profileImageInput.addEventListener("change", () => {

    const file = profileImageInput.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Only JPG, PNG and WEBP images are allowed.");
        profileImageInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size must be less than 5 MB.");
        profileImageInput.value = "";
        return;
    }

    const imageURL = URL.createObjectURL(file);

    const preview = new Image();

    preview.onload = () => {

        profileImage.src = imageURL;
        profileImage.style.display = "block";

        if (previewImageURL) {
            URL.revokeObjectURL(previewImageURL);
        }

        previewImageURL = imageURL;
    };

    preview.onerror = () => {
        URL.revokeObjectURL(imageURL);
        alert("Unable to preview this image. Please select another image.");
        profileImageInput.value = "";
    };

    preview.src = imageURL;

});


// ========================================
// UPDATE PROFILE
// ========================================

profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = usernameInput.value.trim();
    const bio = bioInput.value.trim();

    if (username.length < 3) {
        profileMessage.textContent =
            "Username must contain at least 3 characters.";

        profileMessage.style.color = "red";
        return;
    }

    if (bio.length > 500) {
        profileMessage.textContent =
            "Bio cannot exceed 500 characters.";

        profileMessage.style.color = "red";
        return;
    }

    const formData = new FormData();

    formData.append("username", username);
    formData.append("bio", bio);

    const imageFile = profileImageInput.files[0];

    if (imageFile) {
        formData.append("profile_image", imageFile);
    }

    try {
        saveProfileBtn.disabled = true;
        saveProfileBtn.textContent = "Saving...";

        const response = await fetch(`${API_URL}/me`, {
            method: "PUT",

            headers: {
                Authorization: `Bearer ${token}`
            },

            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Profile update failed.");
        }

        originalProfile = data.profile;

        // Update displayed information
        displayUsername.textContent = data.profile.username;
        displayEmail.textContent = data.profile.email;
        displayRole.textContent = data.profile.role;

        usernameInput.value = data.profile.username;
        bioInput.value = data.profile.bio || "";

        // Update profile image
        if (isValidProfileImagePath(data.profile.profile_image)) {
            profileImage.src =
                data.profile.profile_image + "?t=" + Date.now();
        } else {
            profileImage.src = "images/default-avatar.svg";
        }

        // Update localStorage username
        const storedUser = JSON.parse(
            localStorage.getItem("blogifyUser") || "{}"
        );

        storedUser.username = data.profile.username;

        localStorage.setItem(
            "blogifyUser",
            JSON.stringify(storedUser)
        );

        const navUserName = document.getElementById("navUserName");

        if (navUserName) {
            navUserName.textContent = data.profile.username;
        }

        profileImageInput.value = "";

        profileMessage.textContent =
            "Profile updated successfully!";

        profileMessage.style.color = "green";

    } catch (error) {
        console.error("Profile Update Error:", error);

        profileMessage.textContent = error.message;
        profileMessage.style.color = "red";

    } finally {
        saveProfileBtn.disabled = false;

        saveProfileBtn.innerHTML =
            '<i class="fas fa-save"></i> Save Changes';
    }
});


// ========================================
// CANCEL PROFILE CHANGES
// ========================================

profileForm.addEventListener("reset", () => {
    setTimeout(() => {
        if (!originalProfile) return;

        usernameInput.value = originalProfile.username;
        emailInput.value = originalProfile.email;
        bioInput.value = originalProfile.bio || "";

        profileImageInput.value = "";

        if (isValidProfileImagePath(originalProfile.profile_image)) {
            profileImage.src = originalProfile.profile_image;
        } else {
            profileImage.src = "images/default-avatar.svg";
        }

        profileMessage.textContent = "";

    }, 0);
});


// ========================================
// LOAD MY PUBLISHED BLOGS
// ========================================

async function loadPublishedBlogs() {
    try {
        const response = await fetch(
            `${BLOG_API_URL}/my-blogs`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load blogs.");
        }

        const blogs = Array.isArray(data)
            ? data
            : data.blogs || [];

        const published = blogs.filter(
            blog => blog.status === "published"
        );

        publishedBlogs.innerHTML = "";

        if (published.length === 0) {
            publishedBlogs.innerHTML = `
                <p>You haven't published any blogs yet.</p>
            `;
            return;
        }

        published.forEach(blog => {
            const card = document.createElement("div");
            card.className = "published-blog-card";

            const title = document.createElement("h3");
            title.textContent = blog.title;

            const description = document.createElement("p");
            description.textContent =
                blog.content
                    ? blog.content
                        .replace(/<[^>]*>/g, " ")
                        .replace(/\s+/g, " ")
                        .trim()
                        .slice(0, 120) + "..."
                    : "No description available.";

            const link = document.createElement("a");
            link.href = `blog.html?slug=${encodeURIComponent(blog.slug)}`;
            link.textContent = "Read More";

            card.append(title, description, link);

            publishedBlogs.appendChild(card);
        });

    } catch (error) {
        console.error("Published Blogs Error:", error);

        publishedBlogs.innerHTML =
            "<p>Unable to load your published blogs.</p>";
    }
}


// ========================================
// INITIALIZE PROFILE PAGE
// ========================================

if (token) {
    loadProfile();
    loadPublishedBlogs();
}
