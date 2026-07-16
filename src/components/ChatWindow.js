import { useState, useEffect, useRef, useCallback } from "react";
import { askQuestion, getChatHistory,
         uploadPdf, getDocuments } from "../services/api";
import { Send, Upload, FileText } from "lucide-react";
import toast from "react-hot-toast";
import { v4 as uuidv4 } from "uuid";

export default function ChatWindow({ sessionId, onSessionCreate }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const bottomRef = useRef(null);
  const fileRef = useRef(null);

  const loadHistory = useCallback(async () => {
    try {
      const res = await getChatHistory(sessionId);
      setMessages(res.data.map(m => ({
        role: m.role.toLowerCase(),
        content: m.content,
        relatedQuestions: []
      })));
    } catch (err) {
      console.error(err);
    }
  }, [sessionId]);

  useEffect(() => {
    if (sessionId) loadHistory();
    else setMessages([]);
  }, [sessionId, loadHistory]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const res = await getDocuments();
      setDocuments(res.data);
    } catch (err) {}
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const question = input.trim();
    const currentSessionId = sessionId || uuidv4();

    // Add user message immediately
    setMessages(prev => [...prev,
      { role: "user", content: question }]);
    setInput("");
    setLoading(true);

    // Add typing indicator
    setMessages(prev => [...prev,
      { role: "assistant", content: null, typing: true }]);

    try {
      const res = await askQuestion(question, currentSessionId);

      // Replace typing indicator with real answer + related questions
      setMessages(prev => [
        ...prev.filter(m => !m.typing),
        {
          role: "assistant",
          content: res.data.answer,
          relatedQuestions: res.data.relatedQuestions || []
        }
      ]);

      if (!sessionId) onSessionCreate(currentSessionId);

    } catch (err) {
      setMessages(prev => prev.filter(m => !m.typing));
      toast.error("Failed to get answer");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleUpload = async () => {
    if (!uploadFile) return toast.error("Select a PDF first");
    setUploading(true);
    try {
      const res = await uploadPdf(uploadFile);
      toast.success(`✅ ${res.data.filename} uploaded! ${res.data.chunks} chunks created`);
      setShowUpload(false);
      setUploadFile(null);
      loadDocuments();
    } catch (err) {
      toast.error(err.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="chat-area">
      {/* Header */}
      <div className="chat-header">
        <h2>
          {sessionId ? "💬 Conversation" : "🧠 DocMind AI"}
        </h2>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {documents.length > 0 && (
            <span style={{ fontSize: "12px", color: "#667eea" }}>
              📄 {documents.length} doc{documents.length > 1 ? "s" : ""} loaded
            </span>
          )}
          <button
            className="btn-upload"
            onClick={() => setShowUpload(true)}
          >
            <Upload size={14} /> Upload PDF
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="messages-container">
        {messages.length === 0 && (
          <div className="empty-state">
            <h3>Ask me anything!</h3>
            <p>Upload a PDF and start asking questions about it</p>
            <div style={{ marginTop: "24px", display: "flex",
                          gap: "12px", flexWrap: "wrap",
                          justifyContent: "center" }}>
              {["What is this document about?",
                "Summarize the key points",
                "What are the main topics?"].map(q => (
                <button
                  key={q}
                  onClick={() => setInput(q)}
                  style={{
                    padding: "8px 16px",
                    background: "rgba(102,126,234,0.1)",
                    border: "1px solid rgba(102,126,234,0.3)",
                    borderRadius: "20px",
                    color: "#667eea",
                    fontSize: "13px",
                    cursor: "pointer"
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="message-avatar">
              {msg.role === "user" ? "👤" : "🤖"}
            </div>
            <div className="message-bubble">
              {msg.typing ? (
                <div className="typing-indicator">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              ) : (
                <>
                  {/* Answer text */}
                  {msg.content}

                  {/* Related Questions */}
                  {msg.role === "assistant" &&
                   msg.relatedQuestions &&
                   msg.relatedQuestions.length > 0 && (
                    <div style={{
                      marginTop: "12px",
                      paddingTop: "12px",
                      borderTop: "1px solid rgba(255,255,255,0.1)"
                    }}>
                      <p style={{
                        fontSize: "12px",
                        color: "#888",
                        marginBottom: "8px"
                      }}>
                        💡 You might also ask:
                      </p>
                      {msg.relatedQuestions.map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => setInput(q)}
                          style={{
                            display: "block",
                            width: "100%",
                            textAlign: "left",
                            padding: "6px 10px",
                            marginBottom: "4px",
                            background: "rgba(102,126,234,0.1)",
                            border: "1px solid rgba(102,126,234,0.3)",
                            borderRadius: "8px",
                            color: "#667eea",
                            fontSize: "12px",
                            cursor: "pointer",
                            transition: "background 0.2s"
                          }}
                          onMouseOver={e =>
                            e.target.style.background =
                            "rgba(102,126,234,0.25)"}
                          onMouseOut={e =>
                            e.target.style.background =
                            "rgba(102,126,234,0.1)"}
                        >
                          → {q}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="input-area">
        <div className="input-wrapper">
          <textarea
            placeholder="Ask a question about your documents..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            className="btn-send"
            onClick={handleSend}
            disabled={loading || !input.trim()}
          >
            <Send size={16} />
          </button>
        </div>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="modal-overlay"
             onClick={() => setShowUpload(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>📄 Upload Document</h3>

            <div
              className="drop-zone"
              onClick={() => fileRef.current?.click()}
            >
              <FileText size={40} color="#667eea" />
              <p>
                {uploadFile
                  ? `✅ ${uploadFile.name}`
                  : "Click to select a PDF file"}
              </p>
              <p style={{ fontSize: "12px", marginTop: "4px" }}>
                Max 10MB
              </p>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".pdf"
              style={{ display: "none" }}
              onChange={(e) => setUploadFile(e.target.files[0])}
            />

            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => {
                  setShowUpload(false);
                  setUploadFile(null);
                }}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={handleUpload}
                disabled={uploading || !uploadFile}
              >
                {uploading ? "Uploading..." : "Upload & Process"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}