import './App.css';
import {authClient} from "./components/auth-client";
import {useEffect, useState} from "react";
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
    return <main>Loading...</main>;
  }
  if (error) {
    return <main>The backend cannot be reached. Please try again later.</main>;
  }
  if (!session) {
    return (
      <main>
        <h1>Welcome Stranger to the FlashCard App!🙂 </h1>
        <button onClick={login}>Log in with Github</button>
      </main>
    );
  }

  return (
    <main>
      <h1>FlashCard App</h1>
      <img src={session.user.image ?? ""} alt="" />
      <h2>{session.user.name}</h2>
      {me && <p>Joined since: {new Date(me.createdAt).toLocaleString()}</p>}
      <button onClick={logout}>Log out</button>
    </main>
  );
}

export default App;
