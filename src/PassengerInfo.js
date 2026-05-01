import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FlightPayButton from './FlightPayButton';

const PassengerInfo = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const flight = location.state?.flight;
  const searchInfo = location.state?.searchInfo;
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [documentId, setDocumentId] = useState('');
  const [isFormValid, setIsFormValid] = useState(false);

  if (!flight) {
    return (
      <div className="booking-page">
        <div className="booking-empty">
          <h2>Информация о пассажире</h2>
          <p>Информация о рейсе отсутствует. Пожалуйста, вернитесь и выберите рейс.</p>
          <button onClick={() => navigate('/flight-booking')}>Назад</button>
        </div>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!fullName || !dob || !gender || !phone || !email || !documentId) {
      alert('Пожалуйста, заполните всю информацию о пассажире.');
      return;
    }

    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];

    let currentOrderId = localStorage.getItem('latestOrderId');
    if (!currentOrderId) {
      currentOrderId = `DH${Date.now()}`;
      localStorage.setItem('latestOrderId', currentOrderId);
    }

    const flightNumber = flight.flight_number || flight.flightNumber || '';

    const existingBookingIndex = bookings.findIndex(
      (booking) =>
        booking.orderId === currentOrderId &&
        booking.type === 'flight' &&
        booking.itemName === flightNumber &&
        booking.status === 'Ожидает оплаты'
    );

    const commonFlightBookingData = {
      type: 'flight',
      userEmail: currentUser?.email || email || 'guest',
      customerEmail: email,
      fullName,
      dateOfBirth: dob,
      gender,
      phone,
      email,
      documentId,
      itemName: flightNumber,
      price: flight.price,
      airline: flight.airline || '',
      createdAt: new Date().toLocaleString(),
      status: 'Ожидает оплаты',
      searchInfo: searchInfo || null,
      flightDetails: {
        flight_number: flightNumber,
        airline: flight.airline || '',
        departure: flight.departure || '',
        arrival: flight.arrival || '',
        date: flight.date || '',
        flight_time: flight.flight_time || '',
        price: flight.price || '',
      },
    };

    if (existingBookingIndex === -1) {
      const newBooking = {
        id: Date.now(),
        orderId: currentOrderId,
        ...commonFlightBookingData,
      };

      localStorage.setItem('bookings', JSON.stringify([...bookings, newBooking]));
    } else {
      const updatedBookings = [...bookings];
      updatedBookings[existingBookingIndex] = {
        ...updatedBookings[existingBookingIndex],
        ...commonFlightBookingData,
      };

      localStorage.setItem('bookings', JSON.stringify(updatedBookings));
    }

    setIsFormValid(true);
    alert('Информация о пассажире успешно сохранена.');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Информация о пассажире</h2>
        <p>Пожалуйста, введите данные для покупки авиабилета</p>

        <div style={{ marginBottom: '16px', textAlign: 'left' }}>
          <p><strong>Рейс:</strong> {flight.flight_number || flight.flightNumber}</p>
          <p><strong>Авиакомпания:</strong> {flight.airline}</p>
          <p><strong>Пункт отправления:</strong> {flight.departure}</p>
          <p><strong>Пункт назначения:</strong> {flight.arrival}</p>
          <p><strong>Дата вылета:</strong> {flight.date}</p>
          {flight.flight_time && <p><strong>Время вылета:</strong> {flight.flight_time}</p>}
          {searchInfo?.passengers && <p><strong>Количество пассажиров:</strong> {searchInfo.passengers}</p>}
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            type="text"
            placeholder="Полное имя"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
          />

          <select value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="">Выберите пол</option>
            <option value="Мужской">Мужской</option>
            <option value="Женский">Женский</option>
          </select>

          <input
            type="text"
            placeholder="Номер телефона"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            type="email"
            placeholder="Электронная почта"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="text"
            placeholder="ID-карта / Паспорт"
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
          />

          <button type="submit">Далее</button>
        </form>

        {isFormValid && (
          <div style={{ marginTop: '20px' }}>
            <FlightPayButton
              flight_number={flight.flight_number || flight.flightNumber}
              price={flight.price}
              currency="usd"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default PassengerInfo;