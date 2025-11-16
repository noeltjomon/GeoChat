import React, { useEffect, useRef, useState } from "react";
import { MdSend } from "react-icons/md";
import "../styles/group-chat.css";
import { useSocket } from "../provider/SocketProvider";

export default function GroupChatPage() {
  const [messages, setMessages] = useState([
    { sender: "Alice", text: "Hey, how are you?", type: "received" },
    { sender: "You", text: "I’m good, what about you?", type: "sent" },
    { sender: "Bob", text: "Hello everyone 👋", type: "received" },
  ]);
  const socket = useSocket()
  const [text, setText] = useState("");
  const endRef = useRef(null);
  
  const handleSend = () => {
    if (text.trim() === "") return;
    setMessages((prev) => [...prev, { sender: "You", text, type: "sent" }]);
    socket.emit('gMessageSend',text)
    setText("");
  };

  //socket.io event handlers
  useEffect(() => {
  if (!socket) return;
  const handleMessage = (sender, text) => {
    setMessages((prev) => [...prev, { sender, text, type: "received" }]);
  };
  socket.on("gMessage", handleMessage);

  return () => {
    socket.off("gMessage", handleMessage);
  };
}, [socket]);


  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="chat-container">
      {/* Chat messages */}
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`chat-message ${msg.type === "sent" ? "sent" : "received"}`}
          >
            {msg.type === "received" && (
              <div className="chat-sender">{msg.sender}</div>
            )}
            <div className="chat-bubble">{msg.text}</div>
          </div>
        ))}
        {/* Scroll anchor */}
        <div ref={endRef} />
      </div>

      {/* Input bar */}
      <div className="chat-input-bar">
        <textarea
          className="chat-input"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={1}
        />
        <button className="send-button" onClick={handleSend}>
          <MdSend size={24} />
        </button>
      </div>
    </div>
  );
}
