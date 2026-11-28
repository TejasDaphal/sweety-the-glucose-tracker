
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateSignup(data) {
  const { name, email, password } = data;

  if (!name || !name.trim()) {
    return "Name is required.";
  }

  if (!email || !emailRegex.test(email.trim())) {
    return "Please enter a valid email address.";
  }

  if (!password || typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters long.";
  }

  return null;
}

function validateLogin(data) {
  const { email, password } = data;

  if (!email || !emailRegex.test(email.trim())) {
    return "Please enter a valid email address.";
  }

  if (!password || typeof password !== "string") {
    return "Password is required.";
  }

  return null;
}

module.exports = {
  validateSignup,
  validateLogin,
};
