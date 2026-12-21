const loginForm = document.getElementById("login-form");

// Show a confirmation banner when redirected from the signup page
const params = new URLSearchParams(location.search);
if (params.get("created") === "1") {
  showMessage("Account created. You can log in now.");
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();
  const form = new FormData(loginForm);
  const submitBtn = loginForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  try {
    // /auth/login expects form fields called "username" and "password"
    const body = new URLSearchParams({
      username: form.get("email"),
      password: form.get("password"),
    });
    const token = await api("/auth/login", { method: "POST", body });
    localStorage.setItem("token", token.access_token);
    const user = await api("/auth/me");
    localStorage.setItem("user", JSON.stringify(user));
    location.href = "/";
  } catch (err) {
    showMessage(err.message, true);
  } finally {
    submitBtn.disabled = false;
  }
});