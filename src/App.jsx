import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import Auth from "./Auth";
import VideoRoom from "./VideoRoom";
import { auth } from "./firebaseConfig";
import "./App.css";

function App() {
  const [roomId, setRoomId] = useState("");
  const [joinedRoom, setJoinedRoom] = useState("");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomFromUrl = params.get("room");

    if (roomFromUrl) {
      setRoomId(roomFromUrl);
    }
  }, []);

  function createRoom() {
    const newRoomId = crypto.randomUUID().slice(0, 8);
    setRoomId(newRoomId);
    setJoinedRoom(newRoomId);
  }

  function joinRoom() {
    if (!roomId.trim()) {
      alert("Please enter a room ID");
      return;
    }

    setJoinedRoom(roomId.trim());
  }

  async function copyRoomLink() {
    const roomLink = `${window.location.origin}?room=${joinedRoom}`;

    try {
      await navigator.clipboard.writeText(roomLink);
      alert("Room link copied");
    } catch (error) {
      console.error(error);
      alert(`Room ID: ${joinedRoom}`);
    }
  }

  if (authLoading) {
    return (
      <main className="app">
        <p>Checking login...</p>
      </main>
    );
  }

  if (user && joinedRoom) {
    return (
      <VideoRoom
        roomId={joinedRoom}
        user={user}
        onCopyRoomLink={copyRoomLink}
        onLeave={() => setJoinedRoom("")}
      />
    );
  }

  return (
    <main className="app">
      <h1 className="brand-title">VMeet</h1>

      <Auth user={user} />

      {user && (
        <section className="lobby-card">
          <div className="lobby-header">
            <h2>Start or join a meeting</h2>
            <p>Connect with others using a private room link.</p>
          </div>

          <button className="primary-action" onClick={createRoom}>
            Create New Meeting
          </button>

          <div className="divider">or join with a room ID</div>

          <div className="join-row">
            <input
              type="text"
              placeholder="Enter room ID"
              value={roomId}
              onChange={(event) => setRoomId(event.target.value)}
            />

            <button onClick={joinRoom}>Join</button>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;