import React, { useState, useEffect } from 'react';

const questions = [
  { type: '🧠 Memory', q: 'What is value of a?', code: 'a = 10\nb = 20', options: ['10', '20', '30'], answer: '10' },
  { type: '👀 Attention', q: 'Find the bug. What will happen?', code: 'x = 5\nprint(X)', options: ['Prints 5', 'Error - X is capital', 'Prints 0'], answer: 'Error - X is capital' },
  { type: '💡 Logic', q: 'What is the output?', code: 'x = 5\ny = 10\nprint(x + y)', options: ['15', '510', '50'], answer: '15' }
];

function App() {
  const [page, setPage] = useState('home');
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(30);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [cheated, setCheated] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [allResults, setAllResults] = useState([]);

  useEffect(() => {
    if (page !== 'test') return;
    setTime(30);
    const timer = setInterval(() => {
      setTime((t) => {
        if (t <= 1) { clearInterval(timer); nextQuestion(false); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [page, current]);

  useEffect(() => {
    if (page !== 'test') return;
    const handleSwitch = () => {
      setTabSwitches((prev) => {
        const newCount = prev + 1;
        setShowWarning(true);
        setTimeout(() => setShowWarning(false), 3000);
        if (newCount >= 3) { setCheated(true); setPage('result'); }
        return newCount;
      });
    };
    const handleVisibility = () => { if (document.hidden) handleSwitch(); };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleSwitch);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleSwitch);
    };
  }, [page]);

  // SAVE RESULT FOR TEACHER when result page opens
  useEffect(() => {
    if (page === 'result' && studentName) {
      const newResult = {
        name: studentName,
        score: score,
        switches: tabSwitches,
        cheated: cheated || tabSwitches >= 3,
        date: new Date().toLocaleString()
      };
      const old = JSON.parse(localStorage.getItem('cogniguide_results') || '[]');
      const updated = [...old, newResult];
      localStorage.setItem('cogniguide_results', JSON.stringify(updated));
      setAllResults(updated);
    }
  }, [page]);

  const loadTeacherData = () => {
    const data = JSON.parse(localStorage.getItem('cogniguide_results') || '[]');
    setAllResults(data);
    setPage('teacher');
  };

  const nextQuestion = (isCorrect) => {
    if (isCorrect) setScore((s) => s + 1);
    if (current + 1 < questions.length) setCurrent(current + 1);
    else setPage('result');
  };

  const startTest = () => {
    if (!studentName.trim()) { alert('Please enter your name first!'); return; }
    setCurrent(0); setScore(0); setTabSwitches(0); setCheated(false); setPage('test');
  };

  if (page === 'home') {
    return (
      <div style={{ textAlign: 'center', marginTop: '60px', fontFamily: 'Arial', padding: '20px' }}>
        <h1 style={{ fontSize: '50px', color: '#6C5CE7' }}>🧠 CogniGuide</h1>
        <p style={{ fontSize: '20px', color: '#555' }}>Test how your brain learns coding - not just marks.</p>
        <div style={{ maxWidth: '400px', margin: '30px auto' }}>
          <input value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Enter Your Name (e.g. Rahul)" style={{ padding: '12px', width: '100%', fontSize: '16px', borderRadius: '8px', border: '1px solid #ccc' }} />
          <button onClick={startTest} style={{ marginTop: '15px', padding: '15px 35px', fontSize: '18px', backgroundColor: '#6C5CE7', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', width: '100%' }}>Start Brain Test →</button>
          <button onClick={loadTeacherData} style={{ marginTop: '10px', padding: '12px', fontSize: '15px', backgroundColor: '#2d3436', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', width: '100%' }}>👩‍🏫 Teacher Dashboard - View All Results</button>
        </div>
        <p style={{ color: 'red', fontSize: '14px' }}>⚠️ Warning: Do NOT switch tabs. 3 switches = Test Auto-Submit</p>
      </div>
    );
  }

  if (page === 'test') {
    const q = questions[current];
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', fontFamily: 'Arial', textAlign: 'center' }}>
        {showWarning && <div style={{ background: '#ff4757', color: 'white', padding: '15px', borderRadius: '10px', marginBottom: '15px', fontWeight: 'bold' }}>⚠️ TAB SWITCH DETECTED! Warning {tabSwitches}/3</div>}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <h3 style={{ color: time <= 10 ? 'red' : 'black' }}>⏰ {time} sec</h3>
          <p style={{ color: tabSwitches > 0 ? 'red' : 'green' }}>🛡️ Tab Switches: {tabSwitches}/3</p>
        </div>
        <p>Hi {studentName} • Question {current + 1} / 3 - {q.type}</p>
        <h2>{q.q}</h2>
        <div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '10px', fontSize: '18px', whiteSpace: 'pre-line' }}>{q.code}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
          {q.options.map((opt) => (<button key={opt} onClick={() => nextQuestion(opt === q.answer)} style={{ padding: '12px', fontSize: '16px', cursor: 'pointer' }}>{opt}</button>))}
        </div>
      </div>
    );
  }

  if (page === 'result') {
    const percent = Math.round((score / 3) * 100);
    return (
      <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Arial', padding: '20px' }}>
        {cheated && <h2 style={{ color: 'red' }}>🚨 TEST AUTO-SUBMITTED - 3 Tab Switches Detected!</h2>}
        <h1>Great {studentName}! Score: {score}/3 ({percent}%)</h1>
        <p>Tab Switches: {tabSwitches} {tabSwitches === 0 ? '✅ No Cheating - Honest Test!' : '⚠️ Cheating Attempts Detected'}</p>
        <p style={{ color: 'green' }}>✅ Your result is saved for Teacher to see!</p>
        <button onClick={() => setPage('home')} style={{ padding: '12px 25px', backgroundColor: '#6C5CE7', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginRight: '10px' }}>← Home</button>
        <button onClick={loadTeacherData} style={{ padding: '12px 25px', backgroundColor: '#2d3436', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>View Teacher Dashboard →</button>
      </div>
    );
  }

  if (page === 'teacher') {
    return (
      <div style={{ maxWidth: '800px', margin: '40px auto', fontFamily: 'Arial', padding: '20px' }}>
        <h1>👩‍🏫 Teacher Dashboard</h1>
        <p>Total Students Tested: {allResults.length}</p>
        {allResults.length === 0 ? <p>No results yet. Ask students to take test first.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#6C5CE7', color: 'white' }}><th style={{ padding: '10px', border: '1px solid #ddd' }}>Name</th><th style={{ padding: '10px', border: '1px solid #ddd' }}>Score</th><th style={{ padding: '10px', border: '1px solid #ddd' }}>Tab Switches</th><th style={{ padding: '10px', border: '1px solid #ddd' }}>Status</th><th style={{ padding: '10px', border: '1px solid #ddd' }}>Time</th></tr></thead>
            <tbody>
              {allResults.map((r, i) => (
                <tr key={i} style={{ background: r.cheated ? '#ffe6e6' : '#e6ffe6' }}>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{r.name}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{r.score}/3</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{r.switches}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{r.cheated ? '🚨 CHEATED' : '✅ Honest'}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd', fontSize: '12px' }}>{r.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div style={{ marginTop: '20px' }}>
          <button onClick={() => setPage('home')} style={{ padding: '12px 25px', backgroundColor: '#6C5CE7', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginRight: '10px' }}>← Back Home</button>
          <button onClick={() => { localStorage.removeItem('cogniguide_results'); setAllResults([]); }} style={{ padding: '12px 25px', backgroundColor: 'red', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Clear All Data</button>
        </div>
      </div>
    );
  }
}

export default App;