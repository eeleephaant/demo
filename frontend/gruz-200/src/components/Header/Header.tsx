import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Header.scss";

interface User {
  id: number;
  login: string;
  full_name: string;
  email: string;
  role: string;
}

interface HeaderProps {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const Header: React.FC<HeaderProps> = ({ user, setUser }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <header className="header">
      <div className="header__container">
        <Link to={user ? "/dashboard" : "/login"} className="header__logo">
          Грузовозофф
        </Link>
        <nav className="header__nav">
          {user ? (
            <>
              <Link to="/dashboard" className="header__link">
                Дашборд
              </Link>
              {user.role === "user" && (
                <Link to="/create-order" className="header__link">
                  Создать заказ
                </Link>
              )}
              {user.role === "admin" && (
                <Link to="/admin" className="header__link">
                  Админ панель
                </Link>
              )}
              <button onClick={handleLogout} className="header__logout">
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="header__link">
                Войти
              </Link>
              <Link to="/register" className="header__link">
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
