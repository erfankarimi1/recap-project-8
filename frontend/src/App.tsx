import './App.css';
import {authClient} from "./components/auth-client";
import {useEffect, useState} from "react";
import {Navigate, Route, Routes} from "react-router";
import Sidebar from "./components/Sidebar";
import NewCardsPage from "./pages/NewCardsPage";
import LearningPage from "./pages/LearningPage";
import MasteredPage from "./pages/MasteredPage";
import ProgressPage from "./pages/ProgressPage";
import ProfilePage from "./pages/ProfilePage";
import type { Me } from "./types/types";

function App() {
  const [me, setMe] = useState<Me | null>(null);
  const {data: session, isPending, error} = authClient.useSession();

  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    fetch("/api/me").then((response) => response.json()).then(setMe);
  }, [userId]);

  function login() {
    authClient.signIn.social({provider: "github", callbackURL: "/"});
  }
  function logout() {
    authClient.signOut();
    setMe(null);
  }

  if (isPending) {
    return <main className="auth"><p className="status">Loading...</p></main>;
  }
  if (error) {
    return (
      <main className="auth">
        <p className="status status-error" role="alert">
          The backend cannot be reached. Please try again later.
        </p>
      </main>
    );
  }
  if (!session) {
    return (
      <main className="auth">
        <section className="auth-card">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <span className="brand-card brand-back"></span>
              <span className="brand-card brand-front">?</span>
            </span>
            <span className="brand-name">FlashCards</span>
          </div>
          <h1>Study smarter with your own flashcards</h1>
          <p className="tagline">Sign in to build your deck and track what you already know.</p>
          <ul className="features">
            <li>Write a question and answer for anything you learn</li>
            <li>Mark cards as known as you practice</li>
            <li>Your cards are private to your account</li>
          </ul>
          <button className="btn-github" onClick={login}>
            <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            Log in with GitHub
          </button>
          <p className="fineprint">We only use your GitHub profile to sign you in.</p>
        </section>
      </main>
    );
  }

  return (
    <div className="shell">
      <Sidebar onLogout={logout} />
      <main className="content">
        <Routes>
          <Route path="/new" element={<NewCardsPage />} />
          <Route path="/learning" element={<LearningPage />} />
          <Route path="/mastered" element={<MasteredPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/profile" element={<ProfilePage user={session.user} me={me} />} />
          <Route path="*" element={<Navigate to="/new" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
