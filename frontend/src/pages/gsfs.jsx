// src/components/VoiceRoom.jsx
import React, { useEffect, useState, useRef } from "react";
import { Room, RoomEvent } from "livekit-client";
import axios from "axios";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../provider/AuthProvider";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import "../styles/voice-chat.css"
export default function VoiceRoom() {
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [isMicOn, setMicOn] = useState(false);
  const audioRefs = useRef({});
  const { roomName } = useOutletContext();
  const { authState } = useAuth();

  useEffect(() => {
    let mounted = true;
    const r = new Room();

    const join = async () => {
      try {
        const accessToken = authState?.accessToken;
        if (!accessToken) throw new Error("no app auth token");

        await navigator.mediaDevices.getUserMedia({ audio: true });

        const res = await axios.post(
          "http://localhost:9000/api/livekit-token",
          { roomName },
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        const { token, livekitUrl } = res.data;
        const wsUrl = livekitUrl.replace(/^http/, "ws");

        await r.connect(wsUrl, token, {
          publishDefaults: { video: false, audio: true },
        });

        if (!mounted) {
          r.disconnect();
          return;
        }

        setRoom(r);

        const updateParticipants = () => {
          const arr = [];
          r.remoteParticipants.forEach((p) =>
            arr.push({
              sid: p.sid,
              identity: p.identity,
              isMuted: p.isMuted?.audio ?? false,
            })
          );
          arr.push({
            sid: r.localParticipant.sid,
            identity: r.localParticipant.identity,
            isLocal: true,
            isMuted: !r.localParticipant.isMicrophoneEnabled,
          });
          setParticipants(arr);
        };

        updateParticipants();

        r.on(RoomEvent.ParticipantConnected, updateParticipants);
        r.on(RoomEvent.ParticipantDisconnected, updateParticipants);
        r.on(RoomEvent.LocalTrackPublished, updateParticipants);
        r.on(RoomEvent.LocalTrackUnpublished, updateParticipants);

        r.on(RoomEvent.TrackSubscribed, (track, pub, participant) => {
          if (track.kind === "audio") {
            const sid = participant.sid;
            let el = audioRefs.current[sid];
            if (!el) {
              el = document.createElement("audio");
              el.autoplay = true;
              el.playsInline = true;
              audioRefs.current[sid] = el;
              const container = document.getElementById("livekit-audio-container");
              if (container) container.appendChild(el);
            }
            el.srcObject = new MediaStream([track.mediaStreamTrack]);
          }
        });

        r.on(RoomEvent.TrackUnsubscribed, (track, pub, participant) => {
          const sid = participant.sid;
          const el = audioRefs.current[sid];
          if (el) {
            el.srcObject = null;
            el.remove();
            delete audioRefs.current[sid];
          }
        });

        try {
          await r.localParticipant.setMicrophoneEnabled(true);
          setMicOn(true);
        } catch (e) {
          console.warn("mic permission failed", e);
        }
      } catch (err) {
        console.error("join voice room err", err);
        alert("Failed to join voice room: " + (err?.response?.data?.message || err.message));
      }
    };

    join();

    return () => {
      mounted = false;
      if (r) r.disconnect();
      setRoom(null);
      const container = document.getElementById("livekit-audio-container");
      if (container) container.innerHTML = "";
      audioRefs.current = {};
    };
  }, [roomName, authState?.accessToken]);

  const toggleMic = async () => {
    if (!room) return;
    const enabled = !isMicOn;
    try {
      await room.localParticipant.setMicrophoneEnabled(enabled);
      setMicOn(enabled);
    } catch (err) {
      console.error("toggle mic error", err);
    }
  };

  const toggleParticipantMute = (sid) => {
    const el = audioRefs.current[sid];
    if (el) {
      el.muted = !el.muted;
      setParticipants((prev) =>
        prev.map((p) =>
          p.sid === sid ? { ...p, locallyMuted: el.muted } : p
        )
      );
    }
  };

  return (
    <div className="voice-room">
      <h2 className="room-title">Voice Room: {roomName}</h2>

      <div className="controls">
        <button onClick={toggleMic} className="btn mic-btn">
          {isMicOn ? <FaMicrophone /> : <FaMicrophoneSlash />}
          {isMicOn ? "Mute" : "Unmute"}
        </button>
        <button
          className="btn leave-btn"
          onClick={() => {
            if (room) room.disconnect();
          }}
        >
          Leave Room
        </button>
      </div>

      <div className="participants-container">
        {participants.map((p) => (
          <div key={p.sid} className="participant-card">
            <h3 className="participant-name">
              {p.identity} {p.isLocal && "(You)"}
            </h3>
            <div className="mic-status">
              {p.isMuted || p.locallyMuted ? (
                <FaMicrophoneSlash color="#ff5252" />
              ) : (
                <FaMicrophone color="#121212" />
              )}
            </div>
            {!p.isLocal && (
              <button
                className="btn mute-btn"
                onClick={() => toggleParticipantMute(p.sid)}
              >
                {p.locallyMuted ? "Unmute" : "Mute"}
              </button>
            )}
          </div>
        ))}
      </div>

      <div id="livekit-audio-container" style={{ display: "none" }} />
    </div>
  );
}
