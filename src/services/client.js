// Ajuste cette URL selon l'endroit où tourne ton PHP natif
// Ex. : "http://localhost:8000/api" ou "http://localhost/culture-express/api"
const BASE_URL = "http://localhost:8000";

async function callApi(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}/${endpoint}`, {
    credentials: "include", // indispensable pour garder le cookie de session PHP ($_SESSION)
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Erreur HTTP ${response.status}`);
  }

  return data;
}

export const api = {
  login: (email, password) =>
    callApi("login.php", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (pseudo, email, password) =>
    callApi("register.php", {
      method: "POST",
      body: JSON.stringify({ pseudo, email, password }),
    }),

  logout: () =>
    callApi("logout.php", {
      method: "POST",
    }),

  rollTheme: () =>
    callApi("roll.php", {
      method: "POST",
    }),

  getQuestions: (themeId) =>
    callApi(`questions.php?themeId=${encodeURIComponent(themeId)}`),

  submitQuiz: (answers) =>
    callApi("submit.php", {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),
};
