import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./ChatBot.css";

const backendURL = "http://127.0.0.1:8000";

export default function ChatBot() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! I'm here to listen and support you. Feel free to share what's on your mind." }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    setMessages(prev => [...prev, { sender: "user", text: trimmed }]);
    setInput("");

    try {
      const predictRes = await axios.post(`${backendURL}/predict`, { message: trimmed });
      setMessages(prev => [...prev, { sender: "bot", text: predictRes.data.response }]);

      const resourcesRes = await axios.post(`${backendURL}/resources`, { message: trimmed });
      const links = resourcesRes.data.resources.map((url, i) => (
        <div key={i}><a href={url} target="_blank" rel="noopener noreferrer">{url}</a></div>
      ));
      setMessages(prev => [...prev, { sender: "bot", links }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: "bot", text: "Error: Could not reach server." }]);
    }
  };

  const handleKeyPress = e => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="chat-wrapper">
      <div className="chat-header">
        <h2>Mental Health Support</h2>
        <p>Komek</p>
      </div>
      <div className="chat-container">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-bubble ${msg.sender}`}>
            {msg.text && <span>{msg.text}</span>}
            {msg.links && <div className="resources">{msg.links}</div>}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="input-area">
        <input
          type="text"
          value={input}
          placeholder="Type your message..."
          onChange={e => setInput(e.target.value)}
          onKeyUp={handleKeyPress}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
