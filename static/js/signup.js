const signupForm = document.getElementById("signup-form");

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();
  const form = new FormData(signupForm);
  const submitBtn = signupForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  try {
    await api("/auth/signup", {
      method: "POST",
      json: {
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
      },
    });
    location.href = "/login.html?created=1";
  } catch (err) {
    showMessage(err.message, true);
    submitBtn.disabled = false;
  }
});