/**
 * App.jsx
 * Root shell component.
 *
 * Manages which "page" is currently visible using a simple `page` state string.
 * This avoids adding React Router as a dependency for a two-screen app.
 * In a larger project, replace the `page` state with <BrowserRouter> + <Routes>.
 *
 * Pages:
 *   "login"    → LoginForm
 *   "register" → RegisterForm
 */

import { useState } from "react";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";

const App = () => {
  // "login" is the default landing page
  const [page, setPage] = useState("login");

  /**
   * navigate(target) — switches the visible page.
   * Passed down as a prop so child forms can trigger navigation
   * without knowing anything about the parent's state.
   *
   * @param {"login"|"register"} target
   */
  const navigate = (target) => setPage(target);

  return (
    <main className="page-wrapper">
      {page === "login" && <LoginForm onNavigate={navigate} />}
      {page === "register" && <RegisterForm onNavigate={navigate} />}
    </main>
  );
};

export default App;