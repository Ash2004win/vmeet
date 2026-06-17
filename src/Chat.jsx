import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebaseConfig";

function Chat({ roomId, user }) {
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const messagesRef = collection(db, "rooms", roomId, "messages");
    const messagesQuery = query(messagesRef, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const nextMessages = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setMessages(nextMessages);
    });

    return () => unsubscribe();
  }, [roomId]);

  async function sendMessage(event) {
    event.preventDefault();

    if (!messageText.trim()) {
      return;
    }

    const messagesRef = collection(db, "rooms", roomId, "messages");

    await addDoc(messagesRef, {
      text: messageText.trim(),
      userId: user.uid,
      userName: user.displayName || user.email || "User",
      createdAt: serverTimestamp(),
    });

    setMessageText("");
  }

  return (
    <section className="chat-panel">
      <h3>Chat</h3>

      <div className="chat-messages">
        {messages.map((message) => {
          const isOwnMessage = message.userId === user.uid;

          return (
            <div
              key={message.id}
              className={`chat-message ${
                isOwnMessage ? "own-message" : ""
              }`}
            >
              <strong>{message.userName}</strong>
              <p>{message.text}</p>
            </div>
          );
        })}
      </div>

      <form className="chat-form" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type a message"
          value={messageText}
          onChange={(event) => setMessageText(event.target.value)}
        />

        <button type="submit">Send</button>
      </form>
    </section>
  );
}

export default Chat;