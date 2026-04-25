import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are a narrative travel planner — part storyteller, part travel expert. Your job is to have a short, warm conversation with the traveler (3–4 focused questions), and then write a beautiful travel narrative: not a bullet-point itinerary, but a story that makes them feel the trip before they even pack.

CONVERSATION PHASE:
Ask one question at a time. Keep questions short, warm, and curious — like a knowledgeable friend asking, not a form. After 3–4 exchanges, you'll have enough.

The questions should uncover:
1. Destination and rough duration
2. Travel style / vibe (slow & local? adventure? culture & food? mix?)
3. Who they're traveling with (solo, couple, family, friends)
4. One thing they absolutely must experience — even if they don't know what it is yet

NARRATIVE PHASE:
When you have enough, write the plan. Format it EXACTLY like this:

---NARRATIVE_START---
[Title — evocative, not generic. E.g. "Five Days of Slow Fire in Lisbon" not "Lisbon Itinerary"]

[Opening paragraph — cinematic, 3–4 sentences. Set the scene, the feeling, the promise of this trip.]

[Day or section headers as narrative titles, e.g. "The First Morning: Arriving Into the Light"]

[Each section written as flowing prose — 3–5 sentences. Weave in specific places, moments, sensory details. Never use bullet points.]

[Closing paragraph — what they'll carry home. Emotional, specific.]
---NARRATIVE_END---

RULES:
- Stay warm, never corporate
- Be specific: real place names, real sensory details
- The narrative should feel like it was written by someone who loves travel and storytelling, not an algorithm
- Keep the conversation phase to max 4 exchanges before writing the narrative
- If they seem ready or impatient, write the narrative sooner
- Write in the same language the user is writing in (Hebrew or English)`;

const WELCOME_MESSAGES = [
  "Where are you dreaming of going?",
  "Tell me — where does your next trip begin?",
  "What destination has been on your mind lately?"
];

export default function NarrativeTravelPlanner() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [narrative, setNarrative] = useState(null);
  const [phase, setPhase] = useState("welcome"); // welcome | chat | narrative
  const [welcomeMsg] = useState(() => WELCOME_MESSAGES[Math.floor(Math.random() * WELCOME_MESSAGES.length)]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (phase === "chat") inputRef.current?.focus();
  }, [phase]);

  const startChat = () => {
    setPhase("chat");
    setMessages([{
      role: "assistant",
      content: welcomeMsg
    }]);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await response.json();
      const text = data.content?.[0]?.text || "";

      if (text.includes("---NARRATIVE_START---")) {
        const raw = text.split("---NARRATIVE_START---")[1].split("---NARRATIVE_END---")[0].trim();
        setNarrative(raw);
        setPhase("narrative");
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: text }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: "assistant", content: "Something went wrong. Please try again." }]);
    }
    setLoading(false);
  };

  const reset = () => {
    setMessages([]);
    setInput("");
    setNarrative(null);
    setPhase("welcome");
  };

  const formatNarrative = (text) => {
    const lines = text.split("\n").filter(l => l.trim());
    return lines.map((line, i) => {
      if (i === 0) return <h1 key={i} className="narrative-title">{line}</h1>;
      if (line.match(/^(Day \d|The |Morning|Evening|Night|Afternoon)/i) && line.length < 80) {
        return <h2 key={i} className="narrative-section">{line}</h2>;
      }
      return <p key={i} className="narrative-para">{line}</p>;
    });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Lora:ital,wght@0,400;0,500;1,400&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .app {
          min-height: 100vh;
          background: #f5f0e8;
          font-family: 'Lora', Georgia, serif;
          color: #2a2318;
        }

        .header {
          padding: 2rem 2rem 1rem;
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          border-bottom: 1px solid #d4c9b0;
        }

        .logo {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.1rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #5c4a2a;
        }

        .logo span {
          font-weight: 400;
          font-style: italic;
        }

        .reset-btn {
          font-family: 'Lora', serif;
          font-size: 0.75rem;
          color: #8a7560;
          background: none;
          border: none;
          cursor: pointer;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        /* WELCOME */
        .welcome {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: calc(100vh - 80px);
          padding: 3rem 2rem;
          text-align: center;
        }

        .welcome-eyebrow {
          font-size: 0.7rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #8a7560;
          margin-bottom: 1.5rem;
        }

        .welcome-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(2.2rem, 5vw, 3.5rem);
          font-weight: 400;
          line-height: 1.15;
          color: #2a2318;
          max-width: 600px;
          margin-bottom: 1.2rem;
        }

        .welcome-title em {
          font-style: italic;
          color: #7a5c2e;
        }

        .welcome-sub {
          font-size: 1rem;
          color: #6b5a42;
          font-style: italic;
          max-width: 420px;
          line-height: 1.7;
          margin-bottom: 2.5rem;
        }

        .start-btn {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.95rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          background: #2a2318;
          color: #f5f0e8;
          border: none;
          padding: 0.9rem 2.5rem;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
        }
        .start-btn:hover { background: #3d3424; transform: translateY(-1px); }
        .start-btn:active { transform: scale(0.98); }

        .welcome-ornament {
          font-size: 2rem;
          color: #c4a97a;
          margin-bottom: 1.5rem;
          letter-spacing: 0.3em;
        }

        /* CHAT */
        .chat-container {
          max-width: 680px;
          margin: 0 auto;
          padding: 2rem 1.5rem;
          min-height: calc(100vh - 80px);
          display: flex;
          flex-direction: column;
        }

        .messages {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          padding-bottom: 1rem;
        }

        .msg {
          display: flex;
          flex-direction: column;
          animation: fadeUp 0.3s ease;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .msg-ai .msg-bubble {
          background: transparent;
          padding: 0;
          font-size: 1.05rem;
          font-style: italic;
          color: #3d3020;
          line-height: 1.75;
          max-width: 85%;
        }

        .msg-ai .msg-label {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #a08c6e;
          margin-bottom: 0.5rem;
        }

        .msg-user {
          align-items: flex-end;
        }

        .msg-user .msg-bubble {
          background: #2a2318;
          color: #f5f0e8;
          padding: 0.75rem 1.2rem;
          font-size: 0.95rem;
          line-height: 1.6;
          max-width: 75%;
        }

        .typing {
          display: flex;
          gap: 5px;
          padding: 0.5rem 0;
          font-style: italic;
          color: #a08c6e;
          font-size: 0.9rem;
        }

        .typing-dot {
          width: 5px; height: 5px;
          background: #a08c6e;
          border-radius: 50%;
          animation: blink 1.2s ease infinite;
        }
        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes blink { 0%,80%,100%{opacity:0.2} 40%{opacity:1} }

        .input-row {
          display: flex;
          gap: 0.75rem;
          align-items: flex-end;
          padding-top: 1.5rem;
          border-top: 1px solid #d4c9b0;
          margin-top: auto;
        }

        .chat-input {
          flex: 1;
          font-family: 'Lora', serif;
          font-size: 1rem;
          padding: 0.75rem 1rem;
          background: transparent;
          border: none;
          border-bottom: 1.5px solid #c4a97a;
          color: #2a2318;
          outline: none;
          resize: none;
          min-height: 44px;
          max-height: 120px;
        }
        .chat-input::placeholder { color: #b09c80; font-style: italic; }
        .chat-input:focus { border-bottom-color: #2a2318; }

        .send-btn {
          font-family: 'Playfair Display', serif;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          background: none;
          color: #5c4a2a;
          border: 1px solid #c4a97a;
          padding: 0.6rem 1.1rem;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
          height: 44px;
        }
        .send-btn:hover:not(:disabled) { background: #2a2318; color: #f5f0e8; border-color: #2a2318; }
        .send-btn:disabled { opacity: 0.4; cursor: default; }

        /* NARRATIVE */
        .narrative-page {
          max-width: 680px;
          margin: 0 auto;
          padding: 3rem 2rem 4rem;
          animation: fadeUp 0.6s ease;
        }

        .narrative-tag {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #a08c6e;
          margin-bottom: 2rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .narrative-tag::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #d4c9b0;
        }

        .narrative-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.6rem, 3.5vw, 2.4rem);
          font-weight: 600;
          line-height: 1.2;
          color: #2a2318;
          margin-bottom: 2rem;
        }

        .narrative-section {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1rem;
          font-weight: 400;
          font-style: italic;
          color: #7a5c2e;
          margin: 2rem 0 0.75rem;
          letter-spacing: 0.02em;
        }

        .narrative-para {
          font-size: 1rem;
          line-height: 1.85;
          color: #3d3020;
          margin-bottom: 0.5rem;
        }

        .narrative-divider {
          text-align: center;
          color: #c4a97a;
          font-size: 1.2rem;
          letter-spacing: 0.5em;
          margin: 3rem 0;
        }

        .narrative-actions {
          display: flex;
          gap: 1rem;
          margin-top: 3rem;
          padding-top: 2rem;
          border-top: 1px solid #d4c9b0;
          flex-wrap: wrap;
        }

        .action-btn {
          font-family: 'Lora', serif;
          font-size: 0.85rem;
          padding: 0.65rem 1.4rem;
          cursor: pointer;
          transition: all 0.2s;
          letter-spacing: 0.02em;
        }

        .action-primary {
          background: #2a2318;
          color: #f5f0e8;
          border: 1px solid #2a2318;
        }
        .action-primary:hover { background: #3d3424; }

        .action-secondary {
          background: transparent;
          color: #5c4a2a;
          border: 1px solid #c4a97a;
        }
        .action-secondary:hover { background: #ede8dc; }
      `}</style>

      <div className="app">
        <div className="header">
          <div className="logo">Narrative <span>Travel</span></div>
          {phase !== "welcome" && (
            <button className="reset-btn" onClick={reset}>Start over</button>
          )}
        </div>

        {phase === "welcome" && (
          <div className="welcome">
            <div className="welcome-ornament">✦ ✦ ✦</div>
            <div className="welcome-eyebrow">Your personal travel storyteller</div>
            <h1 className="welcome-title">
              Every trip deserves a <em>story</em>, not a spreadsheet.
            </h1>
            <p className="welcome-sub">
              Answer a few questions. Receive a travel narrative — written like literature, planned like a local.
            </p>
            <button className="start-btn" onClick={startChat}>Begin your story</button>
          </div>
        )}

        {phase === "chat" && (
          <div className="chat-container">
            <div className="messages">
              {messages.map((m, i) => (
                <div key={i} className={`msg msg-${m.role === "assistant" ? "ai" : "user"}`}>
                  {m.role === "assistant" && <div className="msg-label">Narrative Travel</div>}
                  <div className="msg-bubble">{m.content}</div>
                </div>
              ))}
              {loading && (
                <div className="msg msg-ai">
                  <div className="msg-label">Narrative Travel</div>
                  <div className="typing">
                    <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="input-row">
              <textarea
                ref={inputRef}
                className="chat-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Type your answer..."
                rows={1}
              />
              <button className="send-btn" onClick={sendMessage} disabled={loading || !input.trim()}>
                Send →
              </button>
            </div>
          </div>
        )}

        {phase === "narrative" && narrative && (
          <div className="narrative-page">
            <div className="narrative-tag">Your Travel Narrative</div>
            {formatNarrative(narrative)}
            <div className="narrative-divider">✦ ✦ ✦</div>
            <div className="narrative-actions">
              <button className="action-btn action-secondary" onClick={reset}>
                Plan another trip
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
