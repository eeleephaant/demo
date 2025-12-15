import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Form from "../../components/Form/Form";
import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import "./CreateOrderPage.scss";

const CreateOrderPage: React.FC = () => {
  const [formData, setFormData] = useState({
    date: "",
    time: "",
    weight: "",
    dimensions: "",
    type: "",
    fromAddress: "",
    toAddress: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!formData.date) newErrors.date = "Дата обязательна";
    if (!formData.time) newErrors.time = "Время обязательно";
    if (!formData.weight) newErrors.weight = "Вес обязателен";
    if (!formData.dimensions) newErrors.dimensions = "Габариты обязательны";
    if (!formData.type) newErrors.type = "Тип груза обязателен";
    if (!formData.fromAddress)
      newErrors.fromAddress = "Адрес отправления обязателен";
    if (!formData.toAddress) newErrors.toAddress = "Адрес доставки обязателен";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const departureDate = `${formData.date} ${formData.time}:00`; // Combine date and time

      // Map frontend type to backend type
      const backendType =
        formData.type === "Строительные материалы" ? "regular" : "fragile";

      const response = await fetch(
        "http://127.0.0.1:8000/shipments?login=" +
          user.login +
          "&password=" +
          user.password,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            login: user.login,
            password: user.password,
            departure_date: departureDate,
            mass: parseInt(formData.weight),
            dimension: formData.dimensions,
            dest_address: formData.toAddress,
            shipping_address: formData.fromAddress,
            type: backendType,
          }),
        }
      );

      if (response.ok) {
        alert("Заявка отправлена на рассмотрение!");
        navigate("/dashboard");
      } else {
        const error = await response.json();
        alert(`Ошибка: ${error.detail || "Не удалось отправить заявку"}`);
      }
    } catch (error) {
      console.error("Error creating order:", error);
      alert("Ошибка при отправке заявки");
    }
  };

  return (
    <div className="create-order-page">
      <div className="create-order-page__container">
        <h1 className="create-order-page__title">
          Создание заявки на перевозку
        </h1>
        <Form title="" onSubmit={handleSubmit}>
          <div className="create-order-page__form">
            <div className="form__group">
              <label htmlFor="date">Дата перевозки</label>
              <Input
                type="date"
                value={formData.date}
                onChange={handleChange}
                name="date"
                error={!!errors.date}
                required
              />
              {errors.date && <p className="form__error">{errors.date}</p>}
            </div>
            <div className="form__group">
              <label htmlFor="time">Время перевозки</label>
              <Input
                type="time"
                value={formData.time}
                onChange={handleChange}
                name="time"
                error={!!errors.time}
                required
              />
              {errors.time && <p className="form__error">{errors.time}</p>}
            </div>
            <div className="form__group">
              <label htmlFor="weight">Вес груза (кг)</label>
              <Input
                type="number"
                placeholder="Вес груза"
                value={formData.weight}
                onChange={handleChange}
                name="weight"
                error={!!errors.weight}
                required
              />
              {errors.weight && <p className="form__error">{errors.weight}</p>}
            </div>
            <div className="form__group">
              <label htmlFor="dimensions">Габариты груза</label>
              <Input
                type="text"
                placeholder="2x1x1 м"
                value={formData.dimensions}
                onChange={handleChange}
                name="dimensions"
                error={!!errors.dimensions}
                required
              />
              {errors.dimensions && (
                <p className="form__error">{errors.dimensions}</p>
              )}
            </div>
            <div className="form__group">
              <label htmlFor="type">Тип груза</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className={`input ${errors.type ? "input--error" : ""}`}
                required
              >
                <option value="">Выберите тип груза</option>
                <option value="Строительные материалы">
                  Строительные материалы
                </option>
                <option value="Другое">Другое</option>
              </select>
              {errors.type && <p className="form__error">{errors.type}</p>}
            </div>
            <div className="form__group create-order-page__full-width">
              <label htmlFor="fromAddress">Адрес отправления</label>
              <Input
                type="text"
                placeholder="Введите адрес отправления"
                value={formData.fromAddress}
                onChange={handleChange}
                name="fromAddress"
                error={!!errors.fromAddress}
                required
              />
              {errors.fromAddress && (
                <p className="form__error">{errors.fromAddress}</p>
              )}
            </div>
            <div className="form__group create-order-page__full-width">
              <label htmlFor="toAddress">Адрес доставки</label>
              <Input
                type="text"
                placeholder="Введите адрес доставки"
                value={formData.toAddress}
                onChange={handleChange}
                name="toAddress"
                error={!!errors.toAddress}
                required
              />
              {errors.toAddress && (
                <p className="form__error">{errors.toAddress}</p>
              )}
            </div>
          </div>
          <Button type="submit">Отправить заявку</Button>
        </Form>
      </div>
    </div>
  );
};

export default CreateOrderPage;
