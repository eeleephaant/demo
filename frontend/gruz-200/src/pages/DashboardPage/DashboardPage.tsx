import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button";
import "./DashboardPage.scss";

interface Order {
  id: number;
  date: string;
  time: string;
  weight: string;
  dimensions: string;
  type: string;
  fromAddress: string;
  toAddress: string;
  status: string;
}

const DashboardPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const response = await fetch(
          "http://127.0.0.1:8000/shipments?login=" +
            user.login +
            "&password=" +
            user.password,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (response.ok) {
          const shipments = await response.json();
          const formattedOrders = shipments.map((shipment: any) => ({
            id: shipment.id,
            date: shipment.departure_date
              ? shipment.departure_date.split(" ")[0]
              : "",
            time: shipment.departure_date
              ? shipment.departure_date.split(" ")[1]
              : "",
            weight: `${shipment.mass} кг`,
            dimensions: shipment.dimension,
            type:
              shipment.type === "regular" ? "Строительные материалы" : "Другое",
            fromAddress: shipment.shipping_address,
            toAddress: shipment.dest_address,
            status: shipment.approved_at
              ? "Подтверждено"
              : "Ожидает подтверждения",
          }));
          setOrders(formattedOrders);
        } else {
          console.error("Failed to load orders");
        }
      } catch (error) {
        console.error("Error loading orders:", error);
      }
    };

    loadOrders();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-page__container">
        <div className="dashboard-page__header">
          <h1 className="dashboard-page__title">Мои заявки</h1>
          <div className="dashboard-page__actions">
            <Button onClick={() => navigate("/create-order")}>
              Создать заявку
            </Button>
            <Button variant="secondary" onClick={handleLogout}>
              Выйти
            </Button>
          </div>
        </div>
        <div className="dashboard-page__content">
          {orders.length === 0 ? (
            <p className="dashboard-page__empty">У вас пока нет заявок</p>
          ) : (
            <div className="dashboard-page__orders">
              {orders.map((order) => (
                <div key={order.id} className="order-card">
                  <div className="order-card__header">
                    <h3 className="order-card__title">Заявка #{order.id}</h3>
                    <span
                      className={`order-card__status order-card__status--${order.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div className="order-card__details">
                    <p>
                      <strong>Дата и время:</strong> {order.date} {order.time}
                    </p>
                    <p>
                      <strong>Вес:</strong> {order.weight}
                    </p>
                    <p>
                      <strong>Габариты:</strong> {order.dimensions}
                    </p>
                    <p>
                      <strong>Тип груза:</strong> {order.type}
                    </p>
                    <p>
                      <strong>Откуда:</strong> {order.fromAddress}
                    </p>
                    <p>
                      <strong>Куда:</strong> {order.toAddress}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
