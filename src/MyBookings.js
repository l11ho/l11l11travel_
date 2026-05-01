import React, { useState, useEffect } from 'react';
import HotelReviewForm from './HotelReviewForm';
import HotelReviewsList from './HotelReviewsList';

const MyBookings = () => {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const [myBookings, setMyBookings] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showReviewsList, setShowReviewsList] = useState(false);

  useEffect(() => {
    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];

    if (currentUser) {
      const filteredBookings = bookings.filter(
        (item) => item.userEmail === currentUser.email
      );
      setMyBookings(filteredBookings);
    }
  }, [currentUser]);

  const handleCancelBooking = (bookingId) => {
    const confirmCancel = window.confirm(
      'Вы уверены, что хотите отменить это бронирование?'
    );
    if (!confirmCancel) return;

    const allBookings = JSON.parse(localStorage.getItem('bookings')) || [];
    const updatedBookings = allBookings.filter((item) => item.id !== bookingId);

    localStorage.setItem('bookings', JSON.stringify(updatedBookings));

    if (currentUser) {
      const updatedMyBookings = updatedBookings.filter(
        (item) => item.userEmail === currentUser.email
      );
      setMyBookings(updatedMyBookings);
    }
  };

  const getBookingTitle = (booking) => {
    return (
      booking.hotelName ||
      booking.itemName ||
      booking.tourName ||
      booking.name ||
      'Бронирование'
    );
  };

  const isHotelBooking = (booking) => {
    return (
      booking.hotelName ||
      booking.bookingType === 'hotel' ||
      booking.type === 'hotel' ||
      booking.category === 'hotel'
    );
  };

  const openReviewForm = (booking) => {
    setSelectedHotel(getBookingTitle(booking));
    setShowReviewForm(true);
  };

  const openReviewsList = (booking) => {
    setSelectedHotel(getBookingTitle(booking));
    setShowReviewsList(true);
  };

  if (!currentUser) {
    return (
      <div className="booking-page">
        <div className="booking-empty">
          <h2>Мои бронирования</h2>
          <p>Вам нужно войти в систему, чтобы посмотреть свои бронирования.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <h2>Мои бронирования</h2>

      {myBookings.length === 0 ? (
        <div className="booking-empty">
          <p>У вас пока нет бронирований.</p>
        </div>
      ) : (
        <div className="booking-list">
          {myBookings.map((booking) => (
            <div key={booking.id} className="booking-card">
              <h3>{getBookingTitle(booking)}</h3>
              <p><strong>Клиент:</strong> {booking.fullName}</p>
              <p><strong>Номер телефона:</strong> {booking.phone}</p>
              <p><strong>Адрес:</strong> {booking.address}</p>
              <p><strong>Стоимость:</strong> {booking.price} USD</p>
              <p><strong>Дата бронирования:</strong> {booking.createdAt}</p>
              <p><strong>Статус:</strong> {booking.status}</p>

              {booking.city && (
                <p><strong>Город:</strong> {booking.city}</p>
              )}

              {booking.checkIn && (
                <p><strong>Дата заезда:</strong> {booking.checkIn}</p>
              )}

              {booking.checkOut && (
                <p><strong>Дата выезда:</strong> {booking.checkOut}</p>
              )}

              {booking.guests && (
                <p><strong>Количество гостей:</strong> {booking.guests}</p>
              )}

              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  flexWrap: 'wrap',
                  marginTop: '12px',
                }}
              >
                <button
                  className="cancel-booking-btn"
                  onClick={() => handleCancelBooking(booking.id)}
                >
                  Отменить бронирование
                </button>

                {isHotelBooking(booking) && (
                  <>
                    <button
                      onClick={() => openReviewForm(booking)}
                      style={{
                        padding: '10px 14px',
                        border: 'none',
                        background: '#ff7a45',
                        color: '#fff',
                        borderRadius: '8px',
                        cursor: 'pointer',
                      }}
                    >
                      Оценить
                    </button>

                    <button
                      onClick={() => openReviewsList(booking)}
                      style={{
                        padding: '10px 14px',
                        border: 'none',
                        background: '#444',
                        color: '#fff',
                        borderRadius: '8px',
                        cursor: 'pointer',
                      }}
                    >
                      Показать все отзывы
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showReviewForm && (
        <HotelReviewForm
          hotelName={selectedHotel}
          currentUser={currentUser}
          onClose={() => setShowReviewForm(false)}
        />
      )}

      {showReviewsList && (
        <HotelReviewsList
          hotelName={selectedHotel}
          onClose={() => setShowReviewsList(false)}
        />
      )}
    </div>
  );
};

export default MyBookings;