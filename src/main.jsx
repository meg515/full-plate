import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

/**
 * The app was originally built for an environment that provides a
 * window.storage API (get/set/delete/list) for saving data between
 * visits. This polyfills that same API using the browser's own
 * localStorage, so nothing in App.jsx needs to change. Data stays
 * on this device only.
 */
function makeStorage() {
  return {
    async get(key) {
      const v = window.localStorage.getItem(key);
      if (v === null) return null;
      return { key, value: v, shared: false };
    },
    async set(key, value) {
      window.localStorage.setItem(key, value);
      return { key, value, shared: false };
    },
    async delete(key) {
      window.localStorage.removeItem(key);
      return { key, deleted: true, shared: false };
    },
    async list(prefix) {
      const keys = Object.keys(window.localStorage).filter(
        (k) => !prefix || k.startsWith(prefix)
      );
      return { keys, prefix, shared: false };
    },
  };
}

if (!window.storage) {
  window.storage = makeStorage();
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // offline support is a nice-to-have, fine if this fails
    });
  });
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
