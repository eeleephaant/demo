import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button";
import "./AdminPanelPage.scss";

interface Order {
  id: number;
  userLogin: string;
  date: string;
  time: string;
  weight: string;
  dimensions: string;
  type: string;
  fromAddress: string;
  toAddress: string;
  status: string;
}

const AdminPanelPage: React.FC = () => {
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
            userLogin: `User ${shipment.user_id}`,
            date: shipment.departure_date
              ? shipment.departure_date.split(" ")[0]
              : "",
            time: shipment.departure_date
              ? shipment.departure_date.split(" ")[1]
              : "",
            weight: `${shipment.mass} кг`,
            dimensions: shipment.dimension,
            type: shipment.type === "regular" ? "Хрупкое" : "Другое",
            fromAddress: shipment.shipping_address,
            toAddress: shipment.dest_address,
            status: shipment.approved_at ? "Одобрено" : "На рассмотрении",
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

  const handleConfirmOrder = async (orderId: number) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const response = await fetch(
        `http://127.0.0.1:8000/shipments/${orderId}/approve?login=` +
          user.login +
          "&password=" +
          user.password,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        setOrders(
          orders.map((order) =>
            order.id === orderId ? { ...order, status: "Одобрено" } : order
          )
        );
      } else {
        alert("Ошибка при подтверждении заявки");
      }
    } catch (error) {
      console.error("Error confirming order:", error);
      alert("Ошибка при подтверждении заявки");
    }
  };

  const handleRejectOrder = async (orderId: number) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const response = await fetch(
        `http://127.0.0.1:8000/shipments/${orderId}/reject`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            login: user.login,
            password: user.password,
          }),
        }
      );

      if (response.ok) {
        setOrders(
          orders.map((order) =>
            order.id === orderId ? { ...order, status: "Отклонено" } : order
          )
        );
      } else {
        alert("Ошибка при отклонении заявки");
      }
    } catch (error) {
      console.error("Error rejecting order:", error);
      alert("Ошибка при отклонении заявки");
    }
  };

  const handleDeleteOrder = async (orderId: number) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const response = await fetch(
        `http://127.0.0.1:8000/shipments/${orderId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            login: user.login,
            password: user.password,
          }),
        }
      );

      if (response.ok) {
        setOrders(orders.filter((order) => order.id !== orderId));
      } else {
        alert("Ошибка при удалении заявки");
      }
    } catch (error) {
      console.error("Error deleting order:", error);
      alert("Ошибка при удалении заявки");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="admin-panel-page">
      <div className="admin-panel-page__container">
        <div className="admin-panel-page__header">
          <h1 className="admin-panel-page__title">Панель администратора</h1>
          <Button variant="secondary" onClick={handleLogout}>
            Выйти
          </Button>
        </div>
        <div className="admin-panel-page__content">
          <table className="admin-panel-page__table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Пользователь</th>
                <th>Дата</th>
                <th>Время</th>
                <th>Вес</th>
                <th>Габариты</th>
                <th>Тип груза</th>
                <th>Откуда</th>
                <th>Куда</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.userLogin}</td>
                  <td>{order.date}</td>
                  <td>{order.time}</td>
                  <td>{order.weight}</td>
                  <td>{order.dimensions}</td>
                  <td>{order.type}</td>
                  <td>{order.fromAddress}</td>
                  <td>{order.toAddress}</td>
                  <td>{order.status}</td>
                  <td>
                    <div className="admin-panel-page__actions">
                      {order.status === "На рассмотрении" && (
                        <>
                          <Button onClick={() => handleConfirmOrder(order.id)}>
                            Подтвердить
                          </Button>
                          <Button
                            onClick={() => handleRejectOrder(order.id)}
                            variant="secondary"
                          >
                            Отклонить
                          </Button>
                        </>
                      )}
                      <Button
                        onClick={() => handleDeleteOrder(order.id)}
                        variant="secondary"
                      >
                        Удалить
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanelPage;
