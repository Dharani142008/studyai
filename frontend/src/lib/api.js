const BASE = "https://studyai-jb0q.onrender.com/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: options.body instanceof FormData ? undefined : { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 401 && path !== "/auth/login" && path !== "/auth/signup") {
    try {
      localStorage.removeItem("studyai_auth");
    } catch {
      // ignore
    }
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  health: () => request("/health"),
  me: () => request("/me"),
  updateMe: (patch) => request("/me", { method: "PATCH", body: JSON.stringify(patch) }),

  authSignup: (email, password, name) =>
    request("/auth/signup", { method: "POST", body: JSON.stringify({ email, password, name }) }),
  authLogin: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  authLogout: () => request("/auth/logout", { method: "POST" }),

  subjects: () => request("/subjects"),
  createSubject: (data) => request("/subjects", { method: "POST", body: JSON.stringify(data) }),

  materials: (subjectId) => request(`/materials${subjectId ? `?subject=${subjectId}` : ""}`),
  material: (id) => request(`/materials/${id}`),
  deleteMaterial: (id) => request(`/materials/${id}`, { method: "DELETE" }),
  uploadMaterial: (file, subjectId) => {
    const form = new FormData();
    form.append("file", file);
    if (subjectId) form.append("subjectId", subjectId);
    return request("/materials/upload", { method: "POST", body: form });
  },

  flashcards: (materialId) => request(`/flashcards/${materialId}`),
  reviewFlashcard: (materialId, cardId, knewIt) =>
    request(`/flashcards/${materialId}/${cardId}/review`, {
      method: "POST",
      body: JSON.stringify({ knewIt }),
    }),

  quiz: (materialId) => request(`/quiz/${materialId}`),
  submitQuizAttempt: (materialId, answers) =>
    request(`/quiz/${materialId}/attempts`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),

  schedule: () => request("/schedule"),
  regenerateSchedule: () => request("/schedule/regenerate", { method: "POST" }),
  toggleTask: (date, taskId, done) =>
    request(`/schedule/${date}/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify({ done }),
    }),

  analytics: () => request("/analytics"),
};
