import React, { useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const RegisterForm = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      return setError("رمز عبور و تکرار آن یکسان نیستند");
    }
    setError("");
    setLoading(true);
    try {
      await register(username, password);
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
        <input type="text" placeholder="نام کاربری (انگلیسی، بدون فاصله)" value={username} onChange={(e) => setUsername(e.target.value)} required />
      </div>
      <div className="input-group">
        <span className="input-icon">🔒</span>
        <input type="password" placeholder="رمز عبور" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <div className="input-group">
        <span className="input-icon">🔒</span>
        <input type="password" placeholder="تکرار رمز عبور" value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)} required />
      </div>
      {error && <div className="error shake">{error}</div>}
      <button type="submit" className="btn" disabled={loading}>
        {loading ? "در حال ثبت نام..." : "ثبت نام"}
      </button>
    </form>
  );
};

export default RegisterForm;

