import React, { useState } from "react";

function App() {

  const [topic, setTopic] = useState('')
  const [number, setNumber] = useState(5)
  const [level, setLevel] = useState('Medium')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const Generate = async(e) => {
    e.preventDefault();
    if (!topic.trim() || !level) {
      alert("Please fill all fields!");
      return;
    }
    setLoading(true);
    setOutput('');
    try {
      const prompt = `You MUST output ONLY the questions in this exact format. Start directly with Q.1, Q.2, Q.3, etc. No introduction, no explanation, no extra text. Each question must have exactly 4 options (A, B, C, D) and the correct answer clearly marked. Do not write anything before the first question or after the last question.
        Generate ${number} ${level} multiple-choice questions on ${topic}:
        
        Q.1 [question text]
        A) [option A]
        B) [option B]
        C) [option C]
        D) [option D]
        Answer: [A/B/C/D]
        
        Q.2 [question text]
        A) [option A]
        B) [option B]
        C) [option C]
        D) [option D]
        Answer: [A/B/C/D]
        
        Continue this pattern for Q.${number}. Output ONLY the questions, nothing else.`;
        const res = await fetch("https://api.groq.com/openai/v1/responses", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${import.meta.env.VITE_GROQ_API}`,
            },
            body: JSON.stringify({
              model: "openai/gpt-oss-20b",
              input: prompt,
              max_output_tokens: 2048,
            }),
        });
          
        if (!res.ok) {
            const errorBody = await res.text();
            throw new Error(`API error ${res.status}: ${errorBody}`);
          }
        const data = await res.json();
        console.log(data);
        let text = '';
        if (Array.isArray(data.output) && data.output[1]) {
          const slot = data.output[1];
          if (typeof slot.text === 'string' && slot.text.trim()) {
            text = slot.text;
          } else if (Array.isArray(slot.content) && slot.content.length > 0) {
            const firstText = slot.content.find(item => typeof item.text === 'string' && item.text.trim());
            if (firstText) {
              text = firstText.text;
            } else {
              text = slot.content4
                .map(item => {
                  if (typeof item.text === 'string') return item.text;
                  if (Array.isArray(item.content)) return item.content.map(c => c.text || '').join('');
                  return '';
                })
                .join('\n');
            }
          }
        }
        if (!text && typeof data.output_text === 'string') text = data.output_text;
        if (!text && typeof data.result === 'string') text = String(data.result);
        if (!text && Array.isArray(data.output)) {
          text = data.output.map(o => {
            if (typeof o.text === 'string') return o.text;
            if (Array.isArray(o.content)) return o.content.map(c => c.text || '').join('');
            return '';
          }).join('\n').trim();
        }
        if (!text) text = JSON.stringify(data, null, 2);
        setOutput(text);
    }catch (err) {
        alert('Failed: ' + err.message)
        console.log(err)
    } finally {
      setLoading(false);
    }
  }
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial', maxWidth: '900px', margin: '0 auto' }}>
    <h1>🧠 AI MCQ Generator</h1>
    <form onSubmit={Generate} style={{ marginBottom: '20px' }}>
      <div style={{ marginBottom: '10px' }}>
        <input 
          type="text"
          placeholder="Topic (e.g. JavaScript)"
          value={topic}
          style={{ marginRight: '8px', padding: '8px', width: '200px' }}
          onChange={(e) => setTopic(e.target.value)}
        />
        <input 
          type="number" 
          min="1"
          max="20"
          placeholder="Number"
          style={{ marginRight: '8px', padding: '8px', width: '100px' }}
          value={number}
          onChange={(e) => setNumber(Number(e.target.value))}
        />
        <select 
          value={level}
          style={{ marginRight: '8px', padding: '8px' }}
          onChange={(e) => setLevel(e.target.value)}
        >
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
        <button type="submit" style={{ padding: '8px 16px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }} disabled={loading}>
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>
    </form>
    {output && (
      <div style={{ marginTop: '20px', background: '#f9f9f9', padding: '16px', borderRadius: '8px', border: '1px solid #ddd', whiteSpace: 'pre-wrap', wordWrap: 'break-word', lineHeight: '1.6' }}>
        <h2>MCQ Questions</h2>
        {output}
      </div>
    )}
    </div>
  )
}
export default App;