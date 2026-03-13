import React, { useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const LoginForm = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      navigate("/chat");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="input-group">
        <span className="input-icon">👤</span>
        <input 
          type="text" 
          placeholder="نام کاربری" 
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
          required 
        />
      </div>
      <div className="input-group">
        <span className="input-icon">🔒</span>
        <input 
          type="password" 
          placeholder="رمز عبور" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
        />
      </div>
      {error && <div className="error shake">{error}</div>}
      <button type="submit" className="btn" disabled={loading}>
        {loading ? "لطفاً صبر کنید..." : "ورود به حساب"}
      </button>
    </form>
  );
};

export default LoginForm;

