// Real backend-backed auth: the server holds a session cookie, this flag
// just lets route guards check synchronously without an extra round trip.

import { api } from "./api";

const STORAGE_KEY = "studyai_auth";

function markAuthenticated() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // ignore storage errors (private browsing, etc.)
  }
}

function clearAuthenticated() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export async function login(email, password) {
  try {
    await api.authLogin(email, password);
    markAuthenticated();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message || "invalid_credentials" };
  }
}

export async function signup(email, password, name) {
  try {
    await api.authSignup(email, password, name);
    markAuthenticated();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message || "signup_failed" };
  }
}

export async function logout() {
  clearAuthenticated();
  try {
    await api.authLogout();
  } catch {
    // already logged out server-side; local state is cleared either way
  }
}

export function isAuthenticated() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}
