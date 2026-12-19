import { useCallback, useEffect, useState } from "react";
import { apiUrl } from "./api.js";

export async function adminRequest(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const response = await fetch(apiUrl(path), {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body && !isForm ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      typeof result.detail === "string" ? result.detail : `The request failed (HTTP ${response.status}).`,
    );
    error.status = response.status;
    throw error;
  }
  return result;
}

export function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  return Math.random().toString(16).slice(2, 12);
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function todayIso() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

// <input type="datetime-local"> works in the admin's own timezone; content stores UTC ISO.
export function isoToLocalInput(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

export function localInputToIso(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function moveItem(list, index, delta) {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

// Loads one content collection and saves it back. Saving sends the version id that
// was loaded, so the server refuses to overwrite a change made somewhere else.
export function useContentCollection(name) {
  const [state, setState] = useState({ status: "loading", data: null, saved: null, sha: null, error: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setState((current) => ({ ...current, status: "loading", error: "" }));
    try {
      const result = await adminRequest(`/api/admin/content/${name}`);
      setState({ status: "ready", data: result.data, saved: result.data, sha: result.sha, error: "" });
    } catch (error) {
      setState((current) => ({ ...current, status: "error", error: error.message }));
    }
  }, [name]);

  useEffect(() => {
    load();
  }, [load]);

  const setData = useCallback((updater) => {
    setState((current) => ({
      ...current,
      data: typeof updater === "function" ? updater(current.data) : updater,
    }));
  }, []);

  const save = useCallback(
    async (nextData) => {
      setSaving(true);
      try {
        const payload = nextData === undefined ? state.data : nextData;
        const result = await adminRequest(`/api/admin/content/${name}`, {
          method: "PUT",
          body: JSON.stringify({ data: payload, sha: state.sha }),
        });
        setState({ status: "ready", data: result.data, saved: result.data, sha: result.sha, error: "" });
        return result;
      } finally {
        setSaving(false);
      }
    },
    [name, state.data, state.sha],
  );

  const discard = useCallback(() => {
    setState((current) => ({ ...current, data: current.saved }));
  }, []);

  const dirty = state.status === "ready" && JSON.stringify(state.data) !== JSON.stringify(state.saved);

  return { ...state, setData, save, saving, dirty, discard, reload: load };
}

// Editors with unsaved changes register here, so leaving the page or switching
// section asks first instead of silently losing work.
const unsavedEditors = new Set();

export function confirmLeave() {
  return unsavedEditors.size === 0 || window.confirm("You have unsaved changes. Leave without saving?");
}

export function useUnsavedChangesWarning(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    const token = {};
    unsavedEditors.add(token);
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      unsavedEditors.delete(token);
      window.removeEventListener("beforeunload", warn);
    };
  }, [dirty]);
}
