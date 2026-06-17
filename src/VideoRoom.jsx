import { useEffect, useRef, useState } from "react";
import AgoraRTC from "agora-rtc-sdk-ng";
import { doc, getDoc, setDoc } from "firebase/firestore";
import Chat from "./Chat";
import { TOKEN_SERVER_URL } from "./agoraConfig";
import { db } from "./firebaseConfig";
import { createAgoraUid } from "./userId";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MessageSquare,
  Link,
  PhoneOff,
  X,
} from "lucide-react";


function VideoRoom({ roomId, user, onCopyRoomLink, onLeave }) {
  const localVideoRef = useRef(null);
  const clientRef = useRef(null);
  const localTracksRef = useRef([]);
  const [status, setStatus] = useState("Joining room...");
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const localAgoraUid = createAgoraUid(user.uid);
  const localUserName = user.displayName || user.email || "User";

  async function getAgoraToken(channelName, uid) {
    const response = await fetch(
      `${TOKEN_SERVER_URL}/api/agora-token?channelName=${encodeURIComponent(
        channelName
      )}&uid=${uid}`
    );

    if (!response.ok) {
      throw new Error("Failed to get Agora token");
    }

    return response.json();
  }

  async function saveParticipant(uid, currentUser) {
    const participantRef = doc(
      db,
      "rooms",
      roomId,
      "participants",
      String(uid)
    );

    await setDoc(participantRef, {
      uid,
      firebaseUid: currentUser.uid,
      name: currentUser.displayName || currentUser.email || "User",
      email: currentUser.email || "",
    });
  }

  async function getParticipantName(uid) {
    const participantRef = doc(
      db,
      "rooms",
      roomId,
      "participants",
      String(uid)
    );

    const participantSnap = await getDoc(participantRef);

    if (!participantSnap.exists()) {
      return `User ${uid}`;
    }

    return participantSnap.data().name || `User ${uid}`;
  }

  async function toggleMic() {
    const microphoneTrack = localTracksRef.current[0];

    if (!microphoneTrack) {
      return;
    }

    await microphoneTrack.setEnabled(!isMicOn);
    setIsMicOn(!isMicOn);
  }

  async function toggleCamera() {
    const cameraTrack = localTracksRef.current[1];

    if (!cameraTrack) {
      return;
    }

    await cameraTrack.setEnabled(!isCameraOn);
    setIsCameraOn(!isCameraOn);
  }

  useEffect(() => {
    let isMounted = true;

    async function joinAgoraRoom() {
      try {
        await saveParticipant(localAgoraUid, user);

        const client = AgoraRTC.createClient({
          mode: "rtc",
          codec: "vp8",
        });

        clientRef.current = client;

        client.on("user-joined", async (agoraUser) => {
          const participantName = await getParticipantName(agoraUser.uid);

          setRemoteUsers((previousUsers) => {
            const alreadyExists = previousUsers.some(
              (remoteUser) => remoteUser.uid === agoraUser.uid
            );

            if (alreadyExists) {
              return previousUsers;
            }

            return [
              ...previousUsers,
              {
                uid: agoraUser.uid,
                name: participantName,
                agoraUser,
                hasVideo: false,
                hasAudio: false,
              },
            ];
          });
        });

        client.on("user-published", async (agoraUser, mediaType) => {
          await client.subscribe(agoraUser, mediaType);

          const participantName = await getParticipantName(agoraUser.uid);

          setRemoteUsers((previousUsers) => {
            const alreadyExists = previousUsers.some(
              (remoteUser) => remoteUser.uid === agoraUser.uid
            );

            if (alreadyExists) {
              return previousUsers.map((remoteUser) => {
                if (remoteUser.uid !== agoraUser.uid) {
                  return remoteUser;
                }

                return {
                  ...remoteUser,
                  name: participantName,
                  agoraUser,
                  hasVideo:
                    mediaType === "video" ? true : remoteUser.hasVideo,
                  hasAudio:
                    mediaType === "audio" ? true : remoteUser.hasAudio,
                };
              });
            }

            return [
              ...previousUsers,
              {
                uid: agoraUser.uid,
                name: participantName,
                agoraUser,
                hasVideo: mediaType === "video",
                hasAudio: mediaType === "audio",
              },
            ];
          });

          if (mediaType === "audio") {
            agoraUser.audioTrack.play();
          }
        });

        client.on("user-unpublished", (agoraUser, mediaType) => {
          setRemoteUsers((previousUsers) =>
            previousUsers.map((remoteUser) => {
              if (remoteUser.uid !== agoraUser.uid) {
                return remoteUser;
              }

              return {
                ...remoteUser,
                hasVideo:
                  mediaType === "video" ? false : remoteUser.hasVideo,
                hasAudio:
                  mediaType === "audio" ? false : remoteUser.hasAudio,
              };
            })
          );
        });

        client.on("user-left", (agoraUser) => {
          setRemoteUsers((previousUsers) =>
            previousUsers.filter(
              (remoteUser) => remoteUser.uid !== agoraUser.uid
            )
          );
        });

        const tokenData = await getAgoraToken(roomId, localAgoraUid);

        const uid = await client.join(
          tokenData.appId,
          roomId,
          tokenData.token,
          tokenData.uid
        );

        console.log("Joined Agora with UID:", uid);

        const [microphoneTrack, cameraTrack] =
          await AgoraRTC.createMicrophoneAndCameraTracks();

        localTracksRef.current = [microphoneTrack, cameraTrack];

        if (localVideoRef.current) {
          cameraTrack.play(localVideoRef.current);
        }

        await client.publish([microphoneTrack, cameraTrack]);

        if (isMounted) {
          setStatus("You are in the room");
        }
      } catch (error) {
        console.error(error);

        if (isMounted) {
          setStatus("Could not join the room. Check App ID, token, and room ID.");
        }
      }
    }

    joinAgoraRoom();

    return () => {
      isMounted = false;

      localTracksRef.current.forEach((track) => {
        track.stop();
        track.close();
      });

      if (clientRef.current) {
        clientRef.current.removeAllListeners();
        clientRef.current.leave();
      }
    };
  }, [roomId, user, localAgoraUid]);

  return (
  <section className="meeting-screen">
    <header className="meeting-topbar">
      <div>
        <strong>VMEET</strong>
        <span>Room: {roomId}</span>
      </div>
      <p>{status}</p>
    </header>

    <div className={`meeting-main ${isChatOpen ? "chat-open" : ""}`}>
      <div className="meeting-video-area">
        <div className="video-grid meeting-grid">
          <div className="video-tile meeting-tile">
            <div ref={localVideoRef} className="video-player">
              {!isCameraOn && <div className="camera-off">Camera off</div>}
            </div>
            <p>{localUserName} (You)</p>
          </div>

          {remoteUsers.map((remoteUser) => (
            <RemoteVideo key={remoteUser.uid} remoteUser={remoteUser} />
          ))}
        </div>
      </div>

      {isChatOpen && (
  <aside className="meeting-chat">
    <div className="chat-drawer-header">
      <strong>Meeting chat</strong>

      <button
        className="chat-close-button"
        onClick={() => setIsChatOpen(false)}
        aria-label="Close chat"
      >
        <X size={18} />
      </button>
    </div>

    <Chat roomId={roomId} user={user} />
  </aside>
)}
    </div>

    <footer className="meeting-controls">
      <button className="control-button" onClick={toggleMic}>
        {isMicOn ? <Mic size={20} /> : <MicOff size={20} />}
        <span>{isMicOn ? "Mute" : "Unmute"}</span>
      </button>

      <button className="control-button" onClick={toggleCamera}>
        {isCameraOn ? <Video size={20} /> : <VideoOff size={20} />}
        <span>{isCameraOn ? "Camera" : "Camera Off"}</span>
      </button>

      <button
        className={`control-button ${isChatOpen ? "active-control" : ""}`}
        onClick={() => setIsChatOpen(!isChatOpen)}
      >
        <MessageSquare size={20} />
        <span>Chat</span>
      </button>

      <button className="control-button" onClick={onCopyRoomLink}>
        <Link size={20} />
        <span>Invite</span>
      </button>

      <button className="leave-button" onClick={onLeave}>
        <PhoneOff size={20} />
        <span>Leave</span>
      </button>
    </footer>
  </section>
);
}

function RemoteVideo({ remoteUser }) {
  const remoteVideoRef = useRef(null);

  useEffect(() => {
    if (
      remoteVideoRef.current &&
      remoteUser.hasVideo &&
      remoteUser.agoraUser.videoTrack
    ) {
      remoteUser.agoraUser.videoTrack.play(remoteVideoRef.current);
    }

    return () => {
      if (remoteUser.agoraUser.videoTrack) {
        remoteUser.agoraUser.videoTrack.stop();
      }
    };
  }, [remoteUser]);

  return (
    <div className="video-tile">
      <div ref={remoteVideoRef} className="video-player">
        {!remoteUser.hasVideo && (
          <div className="camera-off">Camera off</div>
        )}
      </div>

      <p>{remoteUser.name}</p>
    </div>
  );
}

export default VideoRoom;