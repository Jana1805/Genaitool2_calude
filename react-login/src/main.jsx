import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

// Mount the React app into the #root div in index.html.
// React.StrictMode runs extra checks in development only —
// it double-invokes renders to catch side-effect bugs early.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);