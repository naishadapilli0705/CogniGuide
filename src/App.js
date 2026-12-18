import React, { useState, useEffect } from 'react';

function getRandom(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateQuestions() {
  let a = getRandom(5, 20);
  let b = getRandom(5, 20);
  let c = getRandom(2, 9);
  let d = getRandom(2, 9);
  let x = getRandom(3, 15);
  let y = getRandom(2, 10);

  // 2 MEMORY QUESTIONS
  let memoryPool = [
    { type: 'Memory', q: 'Remember this code, then answer: What is value of a?', code: 'a = ' + a + '\nb = ' + b, options: ['' + a, '' + b, '' + (a + b)], answer: '' + a },
    { type: 'Memory', q: 'How many times will this loop run?', code: 'for i in range(' + c + '):\n    print(i)', options: ['' + c, '' + (c + 1), '' + (c - 1)], answer: '' + c },
    { type: 'Memory', q: 'What was the value of y?', code: 'x = ' + x + '\ny = ' + y + '\nprint(x)', options: ['' + y, '' + x, '' + (x + y)], answer: '' + y },
    { type: 'Memory', q: 'What was the second line?', code: 'a = ' + a + '\nb = ' + b + '\nprint(a)', options: ['b = ' + b, 'a = ' + a, 'print(b)'], answer: 'b = ' + b }
  ];

  // 2 ATTENTION QUESTIONS
  let attentionPool = [
    { type: 'Attention', q: 'Find the bug. What will happen?', code: 'x = ' + x + '\nprint(X)', options: ['Prints ' + x, 'Error - X is capital', 'Prints 0'], answer: 'Error - X is capital' },
    { type: 'Attention', q: 'Find the bug?', code: 'if ' + x + ' > 5:\nprint(Big)', options: ['No Bug', 'Error - Indentation missing', 'Prints Big'], answer: 'Error - Indentation missing' },
    { type: 'Attention', q: 'Find the bug. What will happen?', code: 'name = John\nprint(name)', options: ['Prints John', 'Error - Missing quotes', 'Prints name'], answer: 'Error - Missing quotes' },
    { type: 'Attention', q: 'Find the bug?', code: 'x = ' + d + '\nif x = 5:\n    print(Yes)', options: ['Prints Yes', 'Error - Should be ==', 'No Bug'], answer: 'Error - Should be ==' }
  ];

  // 2 LOGIC QUESTIONS
  let logicPool = [
    { type: 'Logic', q: 'What is the output?', code: 'x = ' + a + '\ny = ' + b + '\nprint(x + y)', options: ['' + (a + b), '' + a + b, '' + (a * b)], answer: '' + (a + b) },
    { type: 'Logic', q: 'What is the output?', code: 'x = ' + a + '\ny = ' + b + '\nprint(x - y)', options: ['' + (a - b), '' + (a + b), '' + (b - a)], answer: '' + (a - b) },
    { type: 'Logic', q: 'What is the output?', code: 'x = ' + x + '\nif x > 10:\n    print(Big)\nelse:\n    print(Small)', options: ['Big', 'Small', 'Error'], answer: x > 10 ? 'Big' : 'Small' },
    { type: 'Logic', q: 'What is the output?', code: 'a = ' + a + '\nif a % 2 == 0:\n    print(Even)\nelse:\n    print(Odd)', options: ['Even', 'Odd', 'Error'], answer: a % 2 === 0 ? 'Even' : 'Odd' },
    { type: 'Logic', q: 'What will this function return?', code: 'def add(a, b):\n    return a + b\nprint(add(' + a + ', ' + b + '))', options: ['' + (a + b), '' + a + b, 'None'], answer: '' + (a + b) }
  ];

  let pick2 = (arr) => arr.sort(() => 0.5 - Math.random()).slice(0, 2);
  let finalQuestions = [...pick2(memoryPool), ...pick2(attentionPool), ...pick2(logicPool)];
  return finalQuestions.sort(() => 0.5 - Math.random());
}

function App() {
  const [questions, setQuestions] = useState(() => generateQuestions());
  const [page, setPage] = useState('home');
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(30);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [cheated, setCheated] = useState(false);
  const [allResults, setAllResults] = useState([]);
  const [showOptions, setShowOptions] = useState(true);
  const [showCode, setShowCode] = useState(true);
  const [memorizePhase, setMemorizePhase] = useState(false);

  useEffect(() => {
    if (page !== 'test') return;
    setTime(30);
    // ALL QUESTIONS: 15 secs Code Only, then Question + Options
    setMemorizePhase(true);
    setShowOptions(false);
    setShowCode(true);
    const t1 = setTimeout(() => { setMemorizePhase(false); setShowCode(false); setShowOptions(true); }, 15000);
    const timer = setInterval(() => {
      setTime((t) => { if (t <= 1) { clearInterval(timer); nextQuestion(false); return 0; } return t - 1; });
    }, 1000);
    return () => { clearInterval(timer); clearTimeout(t1); };
  }, [page, current]);

  useEffect(() => {
    if (page !== 'test') return;
    const handleVisibility = () => {
      if (document.hidden) {
        setTabSwitches((prev) => {
          const newCount = prev + 1;
          setShowWarning(true);
          setTimeout(() => setShowWarning(false), 3000);
          if (newCount >= 3) { setCheated(true); finishTest(score, newCount, true); }
          return newCount;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [page]);

  const finishTest = (finalScore, finalTabSwitches, isCheated) => {
    let newResult = { name: 'Test Student', score: finalScore, total: questions.length, percent: Math.round((finalScore / questions.length) * 100), tabSwitches: finalTabSwitches, cheated: isCheated, date: new Date().toLocaleString() };
    let oldData = JSON.parse(localStorage.getItem('cogniguide_results') || '[]');
    oldData.push(newResult);
    localStorage.setItem('cogniguide_results', JSON.stringify(oldData));
    setPage('result');
  };

  const nextQuestion = (isCorrect) => {
    let newScore = isCorrect ? score + 1 : score;
    if (isCorrect) setScore(newScore);
    if (current + 1 < questions.length) { setCurrent(current + 1); }
    else { finishTest(newScore, tabSwitches, cheated); }
  };

  const startTest = () => { setQuestions(generateQuestions()); setCurrent(0); setScore(0); setTabSwitches(0); setCheated(false); setPage('test'); };
  const openDashboard = () => { let data = JSON.parse(localStorage.getItem('cogniguide_results') || '[]'); setAllResults(data); setPage('dashboard'); };

  if (page === 'home') {
    return (
      <div style={{ textAlign: 'center', marginTop: '60px', fontFamily: 'Arial', padding: '20px' }}>
        <h1 style={{ fontSize: '50px', color: '#6C5CE7' }}>CogniGuide</h1>
        <p style={{ fontSize: '20px', color: '#555' }}>Test how your brain learns coding - not just marks.</p>
        <p>6 Questions - 2 Memory + 2 Attention + 2 Logic - 30 sec each - Anti-Cheat ON</p>
        <p style={{ color: 'red', fontSize: '14px' }}>Warning: Do NOT switch tabs. 3 switches = Test Auto-Submit</p>
        <button onClick={startTest} style={{ marginTop: '20px', padding: '15px 35px', fontSize: '18px', backgroundColor: '#6C5CE7', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Start Brain Test</button>
        <br /><br />
        <button onClick={openDashboard} style={{ padding: '12px 25px', fontSize: '16px', backgroundColor: '#00b894', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Teacher Dashboard (Database)</button>
      </div>
    );
  }

  if (page === 'test') {
    const q = questions[current];
    if (memorizePhase) {
      return (
        <div style={{ maxWidth: '600px', margin: '40px auto', fontFamily: 'Arial', textAlign: 'center' }}>
          {showWarning && (<div style={{ background: '#ff4757', color: 'white', padding: '15px', borderRadius: '10px', marginBottom: '15px', fontWeight: 'bold' }}>TAB SWITCH DETECTED! Warning {tabSwitches}/3</div>)}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><h3 style={{ color: time <= 10 ? 'red' : 'black' }}>{time} sec</h3><p>Tab Switches: {tabSwitches}/3</p></div>
          <p>Question {current + 1} / {questions.length} - {q.type}</p>
          <h2 style={{ color: '#6C5CE7' }}>Memorize This Code - 15 Secs!</h2>
          <div style={{ background: '#f5f5f5', padding: '30px', borderRadius: '10px', fontSize: '22px', whiteSpace: 'pre-line', fontWeight: 'bold' }}>{q.code}</div>
          <p style={{ fontSize: '18px', color: 'red', fontWeight: 'bold', marginTop: '20px' }}>Memorize the code carefully. Question will appear after 15 seconds!</p>
        </div>
      );
    }
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', fontFamily: 'Arial', textAlign: 'center' }}>
        {showWarning && (<div style={{ background: '#ff4757', color: 'white', padding: '15px', borderRadius: '10px', marginBottom: '15px', fontWeight: 'bold' }}>TAB SWITCH DETECTED! Warning {tabSwitches}/3</div>)}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><h3 style={{ color: time <= 10 ? 'red' : 'black' }}>{time} sec</h3><p style={{ color: tabSwitches > 0 ? 'red' : 'green' }}>Tab Switches: {tabSwitches}/3</p></div>
        <p>Question {current + 1} / {questions.length} - {q.type}</p>
        <h2>{q.q}</h2>
        {showCode ? (<div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '10px', fontSize: '18px', whiteSpace: 'pre-line' }}>{q.code}</div>) : (<div style={{ background: '#ffeaa7', padding: '20px', borderRadius: '10px', fontSize: '18px' }}>Code Hidden! Do you remember? Now answer!</div>)}
        {showOptions && (<div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>{q.options.map((opt) => (<button key={opt} onClick={() => nextQuestion(opt === q.answer)} style={{ padding: '12px', fontSize: '16px', cursor: 'pointer' }}>{opt}</button>))}</div>)}
      </div>
    );
  }

  if (page === 'result') {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div style={{ textAlign: 'center', marginTop: '40px', fontFamily: 'Arial', padding: '20px' }}>
        {cheated && <h2 style={{ color: 'red' }}>TEST AUTO-SUBMITTED - 3 Tab Switches Detected!</h2>}
        <h1>Your Score: {score}/{questions.length} ({percent}%)</h1>
        <p>Tab Switches: {tabSwitches} {tabSwitches === 0 ? 'No Cheating' : 'Cheating Attempts Detected'}</p>
        <p style={{ color: 'green', fontWeight: 'bold' }}>Result Saved to Database!</p>
        <div style={{ background: '#f0f0ff', padding: '20px', borderRadius: '12px', maxWidth: '500px', margin: '20px auto', textAlign: 'left' }}>
          <h3>Your 7-Day Plan:</h3><p>Day 1-2: Practice Variables and Print</p><p>Day 3-4: Practice If-Else and Loops</p><p>Day 5-7: Practice Functions + 1 Bug Finding daily</p>
        </div>
        <button onClick={openDashboard} style={{ padding: '12px 25px', backgroundColor: '#00b894', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginRight: '10px' }}>View Dashboard</button>
        <button onClick={() => setPage('home')} style={{ padding: '12px 25px', backgroundColor: '#6C5CE7', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Home</button>
      </div>
    );
  }

  if (page === 'dashboard') {
    return (
      <div style={{ maxWidth: '700px', margin: '40px auto', fontFamily: 'Arial', padding: '20px' }}>
        <h1 style={{ textAlign: 'center' }}>Teacher Dashboard</h1>
        <p style={{ textAlign: 'center', color: '#555' }}>Data coming from Database (LocalStorage)</p>
        {allResults.length === 0 ? (<p style={{ textAlign: 'center' }}>No results yet. Take a test first.</p>) : (allResults.map((r, i) => (
          <div key={i} style={{ background: '#f5f5f5', padding: '15px', borderRadius: '10px', marginBottom: '10px' }}>
            <b>{r.name}</b> - Score: {r.score}/{r.total} ({r.percent}%) - Tab Switches: {r.tabSwitches} {r.cheated ? 'Cheated' : 'Honest'}<br /><small>{r.date}</small>
          </div>
        )))}
        <div style={{ textAlign: 'center', marginTop: '20px' }}><button onClick={() => setPage('home')} style={{ padding: '12px 25px', backgroundColor: '#6C5CE7', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Back to Home</button></div>
      </div>
    );
  }
}

export default App;


