import { useEffect, useRef, useState } from "react";
import { RiArrowUpLine } from "react-icons/ri";
import aiService from "../services/aiService";
import { errorText } from "../utils/tasks";

const QUESTIONS = [
  "What should I do first?",
  "Can I finish everything due today?",
  "Which task can wait?",
];

export default function ChatPanel() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const logRef = useRef(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const send = async (question) => {
    const text = question.trim();
    if (!text || sending) return;
    setMessages((m) => [...m, { from: "me", text }]);
    setInput("");
    setSending(true);
    try {
      const res = await aiService.chat(text);
      setMessages((m) => [...m, { from: "athena", text: res.data.response }]);
    } catch (e) {
      setMessages((m) => [...m, { from: "bad", text: errorText(e, "Athena didn't answer. Send your question again.") }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="panel chat">
      <div className="panel-head"><h2>Ask Athena</h2></div>
      <div className="chat-log" ref={logRef} aria-live="polite">
        {messages.length === 0 && (
          <>
            <p className="muted">Athena can see your tasks and deadlines. Ask about them in your own words.</p>
            <div className="asks">
              {QUESTIONS.map((q) => (
                <button key={q} type="button" className="chip" onClick={() => send(q)}>{q}</button>
              ))}
            </div>
          </>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.from}`}>{m.text}</div>
        ))}
        {sending && <div className="bubble" aria-label="Athena is answering"><span className="dots"><i /><i /><i /></span></div>}
      </div>
      <form className="ask" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about your tasks" aria-label="Your question" />
        <button className="icon-btn" disabled={!input.trim() || sending} aria-label="Send"><RiArrowUpLine size={20} /></button>
      </form>
    </section>
  );
}
