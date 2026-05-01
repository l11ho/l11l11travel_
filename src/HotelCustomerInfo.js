import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const HotelCustomerInfo = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const hotel = location.state?.hotel;
  const bookingInfo = location.state?.bookingInfo;

  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  if (!hotel || !bookingInfo) {
    return (
      <div className="booking-page">
        <div className="booking-empty">
          <p>Нет информации об отеле. Вернитесь и выберите номер.</p>
          <button onClick={() => navigate('/hotel-booking')}>Вернуться</button>
        </div>
      </div>
    );
  }

  const handleContinue = (e) => {
    e.preventDefault();

    if (!fullName || !dateOfBirth || !phone || !email) {
      alert('Заполните все поля.');
      return;
    }

    if ((hotel.availableRooms ?? 10) <= 0) {
      alert('Свободных номеров больше нет.');
      return;
    }

    navigate('/payment', {
      state: {
        hotel,
        bookingInfo,
        customerInfo: {
          fullName,
          dateOfBirth,
          phone,
          email,
        },
      },
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Данные клиента</h2>
        <p>Введите данные, чтобы продолжить оплату</p>

        <div style={{ marginBottom: '16px', textAlign: 'left' }}>
          <p><strong>Отель:</strong> {hotel.name}</p>
          <p><strong>Дата заезда:</strong> {bookingInfo.checkIn}</p>
          <p><strong>Дата выезда:</strong> {bookingInfo.checkOut}</p>
          <p><strong>Количество гостей:</strong> {bookingInfo.guests}</p>
          <p><strong>Свободных номеров:</strong> {hotel.availableRooms ?? 10}</p>
        </div>

        <form onSubmit={handleContinue} className="auth-form">
          <input
            type="text"
            placeholder="ФИО"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <input
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
          />

          <input
            type="text"
            placeholder="Номер телефона"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            type="email"
            placeholder="Gmail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button type="submit">Продолжить</button>
        </form>
      </div>
    </div>
  );
};

export default HotelCustomerInfo;