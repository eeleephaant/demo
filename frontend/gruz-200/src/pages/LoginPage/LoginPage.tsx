import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Form from "../../components/Form/Form";
import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import "./LoginPage.scss";

const LoginPage: React.FC = () => {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          login,
          password,
        }),
      });

      if (response.ok) {
        const userData = await response.json();
        localStorage.setItem("user", JSON.stringify({ ...userData, password }));
        // Dispatch custom event to update header
        window.dispatchEvent(
          new CustomEvent("userLogin", { detail: { ...userData, password } })
        );
        if (userData.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
      } else {
        setError("Неверный логин или пароль");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Ошибка подключения к серверу");
    }
  };

  return (
    <div className="login-page">
      <div className="login-page__container">
        <Form title="Вход в систему" onSubmit={handleSubmit}>
          <div className="form__group">
            <Input
              type="text"
              placeholder="Логин"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
            />
          </div>
          <div className="form__group">
            <Input
              type="password"
              placeholder="Пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="form__error">{error}</p>}
          <Button type="submit">Войти</Button>
        </Form>
      </div>
    </div>
  );
};

export default LoginPage;
