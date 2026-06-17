import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "./firebaseConfig";

function Auth({ user }) {
  const [isSignup, setIsSignup] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function signup() {
    if (!displayName.trim() || !email.trim() || !password.trim()) {
      alert("Please fill all fields");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(userCredential.user, {
        displayName: displayName.trim(),
      });
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  }

  async function login() {
    if (!email.trim() || !password.trim()) {
      alert("Please enter email and password");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  }

  async function logout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error(error);
      alert("Logout failed");
    }
  }

  if (user) {
    return (
      <section className="user-bar">
        <div>
          <strong>{user.displayName || "User"}</strong>
          <p>{user.email}</p>
        </div>

        <button onClick={logout}>Logout</button>
      </section>
    );
  }

  return (
  <section className="auth-card">
    <div className="auth-header">
      <h2>{isSignup ? "Create your account" : "Welcome back"}</h2>
      <p>
        {isSignup
          ? "Choose a username and password to start meetings."
          : "Login to create or join a VMeet room."}
      </p>
    </div>

    {isSignup && (
      <input
        type="text"
        placeholder="Username"
        value={displayName}
        onChange={(event) => setDisplayName(event.target.value)}
      />
    )}

    <input
      type="email"
      placeholder="Email"
      value={email}
      onChange={(event) => setEmail(event.target.value)}
    />

    <input
      type="password"
      placeholder="Password"
      value={password}
      onChange={(event) => setPassword(event.target.value)}
    />

    {isSignup ? (
      <button className="primary-action" onClick={signup}>
        Create Account
      </button>
    ) : (
      <button className="primary-action" onClick={login}>
        Login
      </button>
    )}

    <button
      className="text-button"
      onClick={() => setIsSignup(!isSignup)}
    >
      {isSignup
        ? "Already have an account? Login"
        : "Need an account? Sign up"}
    </button>
  </section>
);
}

export default Auth;