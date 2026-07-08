import { useState, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import Login from "./components/Login";
import Register from "./components/Register";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("login");
  const [username, setUsername] = useState(null);
  const [activeSession, setActiveSession] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUsername = localStorage.getItem("username");
    if (token && savedUsername) {
      setUsername(savedUsername);
      setPage("app");
    }
  }, []);

  const handleLogin = (username) => {
    setUsername(username);
    setPage("app");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setUsername(null);
    setActiveSession(null);
    setPage("login");
  };

  if (page === "login") {
    return (
      <>
        <Toaster position="top-right" />
        <Login
          onLogin={handleLogin}
          onSwitch={() => setPage("register")}
        />
      </>
    );
  }

  if (page === "register") {
    return (
      <>
        <Toaster position="top-right" />
        <Register onSwitch={() => setPage("login")} />
      </>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="app-layout">
        <Sidebar
          username={username}
          activeSession={activeSession}
          onSelectSession={setActiveSession}
          onNewChat={() => setActiveSession(null)}
          onLogout={handleLogout}
        />
        <ChatWindow
          sessionId={activeSession}
          onSessionCreate={(id) => setActiveSession(id)}
        />
      </div>
    </>
  );
}