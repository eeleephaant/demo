import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Form from "../../components/Form/Form";
import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import "./RegisterPage.scss";

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    login: "",
    password: "",
    fio: "",
    phone: "",
    email: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const navigate = useNavigate();

  const validateLogin = (login: string) => {
    const cyrillicRegex = /^[а-яё]{6,}$/i;
    return cyrillicRegex.test(login);
  };

  const validatePassword = (password: string) => {
    return password.length >= 6;
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateFio = (fio: string) => {
    const fioRegex = /^[а-яё\s]+$/i;
    return fioRegex.test(fio);
  };

  const validatePhone = (phone: string) => {
    const phoneRegex = /^[7]\d{10}$/;
    return phoneRegex.test(phone);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!validateLogin(formData.login)) {
      newErrors.login = "Логин должен содержать минимум 6 символов кириллицы";
    }
    if (!validatePassword(formData.password)) {
      newErrors.password = "Пароль должен содержать минимум 6 символов";
    }
    if (!validateFio(formData.fio)) {
      newErrors.fio = "ФИО должно содержать только символы кириллицы и пробелы";
    }
    if (!validatePhone(formData.phone)) {
      newErrors.phone =
        "Телефон должен быть в формате 11 цифр, начинающихся с 7";
    }
    if (!validateEmail(formData.email)) {
      newErrors.email = "Неверный формат электронной почты";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          login: formData.login,
          password: formData.password,
          full_name: formData.fio,
          email: formData.email,
        }),
      });

      if (response.ok) {
        alert("Регистрация успешна!");
        navigate("/login");
      } else {
        const errorData = await response.json();
        setErrors({ general: errorData.detail || "Ошибка регистрации" });
      }
    } catch (error) {
      console.error("Registration error:", error);
      setErrors({ general: "Ошибка подключения к серверу" });
    }
  };

  return (
    <div className="register-page">
      <div className="register-page__container">
        <Form title="Регистрация" onSubmit={handleSubmit}>
          <div className="form__group">
            <Input
              type="text"
              placeholder="Введите логин (кириллица, минимум 6 символов)"
              value={formData.login}
              onChange={handleChange}
              name="login"
              error={!!errors.login}
              required
            />
            {errors.login && <p className="form__error">{errors.login}</p>}
          </div>
          <div className="form__group">
            <Input
              type="password"
              placeholder="Введите пароль (минимум 6 символов)"
              value={formData.password}
              onChange={handleChange}
              name="password"
              error={!!errors.password}
              required
            />
            {errors.password && (
              <p className="form__error">{errors.password}</p>
            )}
          </div>
          <div className="form__group">
            <Input
              type="text"
              placeholder="Введите ФИО"
              value={formData.fio}
              onChange={handleChange}
              name="fio"
              error={!!errors.fio}
              required
            />
            {errors.fio && <p className="form__error">{errors.fio}</p>}
          </div>
          <div className="form__group">
            <Input
              type="text"
              placeholder="Номер телефона"
              value={formData.phone}
              onChange={handleChange}
              name="phone"
              error={!!errors.phone}
              required
            />
            {errors.phone && <p className="form__error">{errors.phone}</p>}
          </div>
          <div className="form__group">
            <Input
              type="email"
              placeholder="Введите email"
              value={formData.email}
              onChange={handleChange}
              name="email"
              error={!!errors.email}
              required
            />
            {errors.email && <p className="form__error">{errors.email}</p>}
          </div>
          {errors.general && <p className="form__error">{errors.general}</p>}
          <Button type="submit">Зарегистрироваться</Button>
        </Form>
      </div>
    </div>
  );
};

export default RegisterPage;
