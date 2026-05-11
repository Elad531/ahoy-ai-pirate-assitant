import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const askPirate = async () => {
    if (!question) return;
    setLoading(true);
    try {
      // We point this to your Node.js server (Port 5000)
      const res = await axios.post('http://localhost:5000/ask', { question });
      setAnswer(res.data.answer);
    } catch (err) {
      setAnswer("Arrr! The server be down in Davy Jones' locker.");
    }
    setLoading(false);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Pirate AI Assistant</h1>
        <div className="card">
          <input 
            type="text" 
            placeholder="Ask me anything, matey..." 
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button onClick={askPirate} disabled={loading}>
            {loading ? 'Thinking...' : 'Ask the Pirate!'}
          </button>
        </div>
        {answer && (
          <div className="response">
            <h3>The Pirate says:</h3>
            <p>{answer}</p>
          </div>
        )}
      </header>
    </div>
  );
}

export default App;