import { useState, useEffect } from "react";

export default function CoachPanel() {
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hello! I am your personal AI Health Coach. How can I assist you today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [typingText, setTypingText] = useState("");

  const [isOpen, setIsOpen] = useState(false);

  // Pulsating typing dots animation
  const typingDots = ["● ○ ○", "● ● ○", "● ● ●", "○ ● ●", "○ ○ ●", "○ ○ ○"];
  const [dotIndex, setDotIndex] = useState(0);

  // Auto-animate pulsating dots
  useEffect(() => {
    if (!isTyping) return;

    const interval = setInterval(() => {
      setDotIndex(i => (i + 1) % typingDots.length);
    }, 300);

    return () => clearInterval(interval);
  }, [isTyping]);

  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.id) setUserId(d.id); })
      .catch(() => { });
  }, []);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");

    try {
      setIsTyping(true);
      setTypingText("");

      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/coach`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: input,
          userId: userId,
          context: [] // Sending empty context as in ChatCoach
        }),
      });

      const data = await res.json();
      let reply = data.reply || "Sorry, this is not in my power, but it will be in the future for sure.";

      // Typewriter animation
      let index = 0;
      const speed = 18;

      const typingInterval = setInterval(() => {
        if (index < reply.length) {
          setTypingText(prev => prev + reply[index]);
          index++;
        } else {
          clearInterval(typingInterval);
          setMessages(prev => [...prev, { sender: "ai", text: reply }]);
          setTypingText("");
          setIsTyping(false);
        }
      }, speed);

    } catch (error) {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        { sender: "ai", text: "⚠️ Network error. Please try again." }
      ]);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="coach-toggle"
      >
        {isOpen ? "✕" : "💬"}
      </button>

      {/* Main Panel */}
      {isOpen && (
        <div className="coach-panel">
          {/* Messages */}
          <div className="messages">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={msg.sender === "user" ? "msg-user" : "msg-ai"}
              >
                {msg.text}
              </div>
            ))}

            {/* Animated AI typing bubble */}
            {isTyping && (
              <div className="msg-ai typing">
                {typingText || typingDots[dotIndex]}
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="input-area">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask your AI health coach..."
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        </div>
      )}

      {/* Styles */}
      <style>
        {`
          .coach-toggle {
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: #2563eb;
            color: white;
            font-size: 24px;
            border: none;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 9999;
            transition: transform 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .coach-toggle:hover {
            transform: scale(1.1);
          }

          .coach-panel {
            position: fixed;
            bottom: 90px;
            right: 20px;
            width: 350px;
            max-width: 90vw;
            height: 500px;
            max-height: 80vh;
            background: rgba(20, 20, 30, 0.95);
            padding: 20px;
            border-radius: 16px;
            backdrop-filter: blur(10px);
            color: white;
            box-shadow: 0 8px 32px rgba(0,0,0,0.4);
            z-index: 9998;
            display: flex;
            flex-direction: column;
            border: 1px solid rgba(255,255,255,0.1);
            animation: slideUp 0.3s ease-out;
          }

          @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .messages {
            flex: 1;
            overflow-y: auto;
            margin-bottom: 15px;
            padding-right: 5px;
          }

          /* Scrollbar styling */
          .messages::-webkit-scrollbar {
            width: 6px;
          }
          .messages::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.2);
            border-radius: 3px;
          }

          .msg-user {
            background: #2563eb;
            color: white;
            padding: 10px 14px;
            margin: 8px 0;
            border-radius: 12px 12px 0 12px;
            text-align: right;
            align-self: flex-end;
            max-width: 85%;
            margin-left: auto;
          }

          .msg-ai {
            background: rgba(255,255,255,0.1);
            padding: 10px 14px;
            margin: 8px 0;
            border-radius: 12px 12px 12px 0;
            color: white;
            max-width: 85%;
          }

          .typing {
            font-style: italic;
            opacity: 0.9;
            letter-spacing: 2px;
            font-size: 1.1em;
          }

          .input-area {
            display: flex;
            gap: 10px;
          }

          input {
            flex: 1;
            padding: 12px;
            border-radius: 8px;
            border: none;
            outline: none;

            /* 🔥 YOUR REQUIREMENT */
            background: white !important;
            color: black !important;
            font-weight: 500;
          }

          input::placeholder {
            color: #666;
          }

          button {
            padding: 10px 16px;
            border-radius: 8px;
            border: none;
            background: #2563eb;
            color: white;
            cursor: pointer;
            font-weight: 600;
          }
          
          /* Panel button override */
          .input-area button {
             background: #2563eb;
          }
        `}
      </style>
    </>
  );
}
