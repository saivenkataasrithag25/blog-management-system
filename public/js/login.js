const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");
const loginBtn = document.getElementById("loginBtn");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    authMessage.textContent = "";
    authMessage.className = "auth-message";

    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Login failed.");
        }

        // Save JWT token for future authenticated requests
        localStorage.setItem("blogifyToken", data.token);

        // Save user information
        localStorage.setItem(
            "blogifyUser",
            JSON.stringify(data.user)
        );

        authMessage.textContent = "Login successful!";
        authMessage.classList.add("success");

        loginBtn.textContent = "Success!";

        // Redirect based on account role
        setTimeout(() => {
            if (data.user.role === "admin") {
                window.location.href = "admin.html";
            } else {
                window.location.href = "index.html";
            }
        }, 700);

    } catch (error) {
        console.error("Login error:", error);

        authMessage.textContent = error.message;
        authMessage.classList.add("error");

        loginBtn.disabled = false;
        loginBtn.textContent = "Login to Account";
    }
});
