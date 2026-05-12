import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [chatHistory]);

  const askPirate = async () => {
    if (!question.trim()) return;
    setLoading(true);
    const currentQ = question;
    setQuestion('');

    try {
      const res = await axios.post('http://localhost:5000/ask', { question: currentQ });
      setChatHistory(prev => [...prev, { q: currentQ, a: res.data.answer }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { q: currentQ, a: "Arrr! The server be down in Davy Jones' locker." }]);
    }
    setLoading(false);
  };

  return (
    <div className="app-container">
      {/* LEFT SIDEBAR */}
      <aside className="sidebar">
        <h2 className="pirate-font">Ship's Log</h2>
        <div className="history-list">
          {chatHistory.map((item, index) => (
            <div key={index} className="history-pill">
              ⚓ {item.q.substring(0, 15)}...
            </div>
          ))}
        </div>
      </aside>

      {/* MAIN CHAT AREA */}
      <main className="main-stage">
        <h1 className="pirate-font logo-text">Ahoy-AI</h1>
        
        <div className="chat-box" ref={scrollRef}>
          {chatHistory.length === 0 ? (
            <div className="empty-state">
              <p className="pirate-font">Speak up, matey! The Captain is waitin'...</p>
            </div>
          ) : (
            chatHistory.map((item, index) => (
              <div key={index} className="message-group">
                <div className="bubble user-bubble">
                  <strong>You:</strong> {item.q}
                </div>
                <div className="bubble pirate-bubble">
                  <strong>Captain:</strong> {item.a}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="input-dock">
          <input 
            type="text" 
            placeholder="Whisper to the deep..." 
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && askPirate()}
          />
          <button onClick={askPirate} disabled={loading} className="pirate-font">
            {loading ? '...' : 'FIRE!'}
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;