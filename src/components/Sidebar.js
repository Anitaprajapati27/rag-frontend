import { useEffect, useState } from "react";
import { getSessions, deleteSession } from "../services/api";
import { Plus, Trash2, LogOut } from "lucide-react";
import toast from "react-hot-toast";

export default function Sidebar({
  username, activeSession, onSelectSession,
  onNewChat, onLogout
}) {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    loadSessions();
  }, [activeSession]);

  const loadSessions = async () => {
    try {
      const res = await getSessions();
      const unique = [...new Set(res.data)];
      setSessions(unique);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (e, sessionId) => {
    e.stopPropagation();
    try {
      await deleteSession(sessionId);
      setSessions(s => s.filter(id => id !== sessionId));
      if (activeSession === sessionId) onNewChat();
      toast.success("Session deleted");
    } catch (err) {
      toast.error("Failed to delete session");
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">🧠 DocMind AI</div>

      <button className="btn-new-chat" onClick={onNewChat}>
        <Plus size={16} /> New Chat
      </button>

      <div className="sidebar-section-title">Recent Chats</div>

      {sessions.length === 0 && (
        <p style={{ color: "#555", fontSize: "13px", marginTop: "8px" }}>
          No conversations yet
        </p>
      )}

      {sessions.map((sessionId, i) => (
        <div
          key={sessionId}
          className={`session-item ${activeSession === sessionId ? "active" : ""}`}
          onClick={() => onSelectSession(sessionId)}
        >
          <span>💬 Chat {i + 1}</span>
          <button
            className="session-delete"
            onClick={(e) => handleDelete(e, sessionId)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}

      <div className="sidebar-bottom">
        <div className="user-info">
          <div className="user-avatar">
            {username?.charAt(0).toUpperCase()}
          </div>
          <span className="user-name">{username}</span>
          <button className="btn-logout" onClick={onLogout}>
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}