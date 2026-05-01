import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PayButton from './PayButton';
import FlightPayButton from './FlightPayButton';
import HotelPayButton from './HotelPayButton';

const PaymentForm = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const tour = location.state?.tour;
  const flight = location.state?.flight;
  const hotel = location.state?.hotel;
  const bookingInfo = location.state?.bookingInfo;
  const customerInfo = location.state?.customerInfo;
  const searchInfo = location.state?.searchInfo;

  const currentUser = JSON.parse(localStorage.getItem('currentUser'));

  const [fullName, setFullName] = useState(
    customerInfo?.fullName || currentUser?.fullName || ''
  );
  const [phone, setPhone] = useState(customerInfo?.phone || '');
  const [address, setAddress] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState(
    customerInfo?.dateOfBirth || ''
  );
  const [email, setEmail] = useState(
    customerInfo?.email || currentUser?.email || ''
  );
  const [isFormValid, setIsFormValid] = useState(false);

  const itemType = useMemo(() => {
    if (tour) return 'tour';
    if (flight) return 'flight';
    if (hotel) return 'hotel';
    return '';
  }, [tour, flight, hotel]);

  const itemName = useMemo(() => {
    if (tour) return tour.name;
    if (flight) return flight.flight_number;
    if (hotel) return hotel.name;
    return '';
  }, [tour, flight, hotel]);

  const itemPrice = useMemo(() => {
    if (tour) return tour.price;
    if (flight) return flight.price;
    if (hotel) return hotel.price;
    return 0;
  }, [tour, flight, hotel]);

  if (!(tour || flight || hotel)) {
    return (
      <div className="booking-page">
        <div className="booking-empty">
          <p>
            Информация о туре, авиабилете или отеле отсутствует. Пожалуйста,
            вернитесь и выберите вариант.
          </p>
          <button onClick={() => navigate('/')}>На главную</button>
        </div>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    if (hotel && (hotel.availableRooms ?? 10) <= 0) {
      alert('Свободных номеров больше нет.');
      return;
    }

    if (flight && (flight.availableSeats ?? 10) <= 0) {
      alert('Свободных мест больше нет.');
      return;
    }

    if (hotel) {
      if (!fullName || !dateOfBirth || !phone || !email) {
        alert('Недостаточно информации о клиенте отеля.');
        return;
      }
    } else {
      if (!fullName || !phone || !address) {
        alert('Пожалуйста, заполните всю информацию.');
        return;
      }
    }

    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];

    let currentOrderId = localStorage.getItem('latestOrderId');
    if (!currentOrderId) {
      currentOrderId = `DH${Date.now()}`;
      localStorage.setItem('latestOrderId', currentOrderId);
    }

    const existingBookingIndex = bookings.findIndex(
      (booking) =>
        booking.orderId === currentOrderId &&
        booking.type === itemType &&
        booking.itemName === itemName &&
        booking.status === 'Ожидает оплаты'
    );

    const commonBookingData = {
      userEmail: currentUser?.email || email || 'guest',
      fullName,
      phone,
      address: hotel ? '' : address,
      dateOfBirth: hotel ? dateOfBirth : '',
      customerEmail: hotel ? email : currentUser?.email || '',
      itemName,
      price: itemPrice,
      type: itemType,
      hotelId: hotel ? hotel.id : null,
      flightId: flight ? (flight.id || flight.flight_number) : null,
      bookingInfo: hotel ? bookingInfo : null,
      searchInfo: flight ? searchInfo || null : null,
      flightDetails: flight
        ? {
            id: flight.id || flight.flight_number || '',
            flight_number: flight.flight_number || '',
            airline: flight.airline || '',
            departure: flight.departure || '',
            arrival: flight.arrival || '',
            date: flight.date || '',
            flight_time: flight.flight_time || '',
            price: flight.price || '',
          }
        : null,
      createdAt: new Date().toLocaleString(),
      status: 'Ожидает оплаты',
    };

    if (existingBookingIndex === -1) {
      const newBooking = {
        id: Date.now(),
        orderId: currentOrderId,
        ...commonBookingData,
      };

      localStorage.setItem('bookings', JSON.stringify([...bookings, newBooking]));
    } else {
      const updatedBookings = [...bookings];
      updatedBookings[existingBookingIndex] = {
        ...updatedBookings[existingBookingIndex],
        ...commonBookingData,
      };

      localStorage.setItem('bookings', JSON.stringify(updatedBookings));
    }

    setIsFormValid(true);
    alert('Бронирование успешно сохранено.');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Оплата {tour ? 'тура' : flight ? 'авиабилета' : 'отеля'}</h2>
        <p>Подтвердите информацию перед оплатой</p>

        {hotel && (
          <div style={{ marginBottom: '16px', textAlign: 'left' }}>
            <p><strong>Отель:</strong> {hotel.name}</p>
            <p><strong>Место:</strong> {bookingInfo?.location}</p>
            <p><strong>Дата заезда:</strong> {bookingInfo?.checkIn}</p>
            <p><strong>Дата выезда:</strong> {bookingInfo?.checkOut}</p>
            <p><strong>Количество гостей:</strong> {bookingInfo?.guests}</p>
            <p><strong>Свободных номеров:</strong> {hotel.availableRooms ?? 10}</p>
          </div>
        )}

        {flight && (
          <div style={{ marginBottom: '16px', textAlign: 'left' }}>
            <p><strong>Рейс:</strong> {flight.flight_number}</p>
            <p><strong>Авиакомпания:</strong> {flight.airline}</p>
            <p><strong>Пункт отправления:</strong> {flight.departure}</p>
            <p><strong>Пункт назначения:</strong> {flight.arrival}</p>
            <p><strong>Дата вылета:</strong> {flight.date}</p>
            {flight.flight_time && (
              <p><strong>Время вылета:</strong> {flight.flight_time}</p>
            )}
            {searchInfo?.passengers && (
              <p><strong>Количество пассажиров:</strong> {searchInfo.passengers}</p>
            )}
            <p><strong>Свободных мест:</strong> {flight.availableSeats ?? 10}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            type="text"
            placeholder="Полное имя"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            readOnly={!!hotel}
          />

          {hotel ? (
            <>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                readOnly
              />

              <input
                type="text"
                placeholder="Номер телефона"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                readOnly
              />

              <input
                type="email"
                placeholder="Электронная почта"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly
              />
            </>
          ) : (
            <>
              <input
                type="text"
                placeholder="Номер телефона"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />

              <input
                type="text"
                placeholder="Адрес"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </>
          )}

          <button type="submit">Подтвердить и продолжить</button>
        </form>

        {isFormValid && (
          <div style={{ marginTop: '20px' }}>
            {tour && (
              <PayButton
                product_name={tour.name}
                amount={tour.price}
                currency="usd"
              />
            )}

            {flight && (
              <FlightPayButton
                flight_number={flight.flight_number}
                price={flight.price}
                currency="usd"
              />
            )}

            {hotel && (
              <HotelPayButton
                hotel_id={hotel.id}
                hotel_name={hotel.name}
                price={hotel.price}
                currency="usd"
                check_in={bookingInfo?.checkIn}
                check_out={bookingInfo?.checkOut}
                guests={bookingInfo?.guests}
                customer_name={fullName}
                customer_dob={dateOfBirth}
                customer_phone={phone}
                customer_email={email}
                hotel_data={hotel}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentForm;