import { useState } from "react";
import axios from "axios";
import "./index.css";

function App() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState("");

  const uploadFile = async () => {
    if (!file) return alert("Select a PDF first");
    const formData = new FormData();
    formData.append("file", file);
    await axios.post("http://127.0.0.1:8000/upload", formData);
    alert("Document uploaded successfully");
  };

  const askQuestion = async () => {
    if (!question) return;
    const formData = new FormData();
    formData.append("question", question);
    const res = await axios.post("http://127.0.0.1:8000/ask", formData);
    setResponse(res.data.answer);
  };

  const getSummary = async () => {
    const res = await axios.get("http://127.0.0.1:8000/summary");
    setResponse(res.data.summary);
  };

  const getQuiz = async () => {
    const res = await axios.get("http://127.0.0.1:8000/quiz");
    setResponse(JSON.stringify(res.data.quiz, null, 2));
  };

  return (
    <div className="page">
      <header className="header">
        <h1>Smart Campus Assistant</h1>
        <p>Learn smarter from your own study materials</p>
      </header>

      <div className="container">
        <div className="card">
          <h3>Upload Course Material</h3>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <button onClick={uploadFile}>Upload</button>
        </div>

        <div className="card">
          <h3>Ask a Question</h3>
          <input
            type="text"
            placeholder="Type your question here..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button onClick={askQuestion}>Get Answer</button>
        </div>

        <div className="card actions">
          <button onClick={getSummary}>Generate Summary</button>
          <button onClick={getQuiz}>Generate Quiz</button>
        </div>

        <div className="card output">
          <h3>Output</h3>
          <pre>{response}</pre>
        </div>
      </div>

      <footer className="footer">
        © 2025 Smart Campus Assistant
      </footer>
    </div>
  );
}

export default App;
