import { useState } from "react";
import { register } from "../services/api";
import toast from "react-hot-toast";

export default function Register({ onSwitch }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!username || !password)
      return toast.error("Fill in all fields");
    if (password.length < 6)
      return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      await register(username, password);
      toast.success("Account created! Please login 🎉");
      onSwitch();
    } catch (err) {
      toast.error(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>🧠 DocMind AI</h1>
          <p>Create your account</p>
        </div>
        <form className="auth-form" onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Choose a username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Choose a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn-primary" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
        <div className="auth-switch">
          Already have an account?{" "}
          <span onClick={onSwitch}>Login here</span>
        </div>
      </div>
    </div>
  );
}