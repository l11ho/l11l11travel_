import React, { useState } from 'react';

function FlightPayButton({ flight_number, price, currency }) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);

    try {
      let orderId = localStorage.getItem('latestOrderId');
      if (!orderId) {
        orderId = `DH${Date.now()}`;
        localStorage.setItem('latestOrderId', orderId);
      }

      const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
      const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {};

      const matchedBooking =
        [...bookings]
          .reverse()
          .find(
            (booking) =>
              booking.type === 'flight' &&
              booking.itemName === flight_number &&
              booking.orderId === orderId &&
              booking.status === 'Ожидает оплаты'
          ) || {};

      const searchInfo = matchedBooking.searchInfo || {};
      const flightDetails = matchedBooking.flightDetails || {};

      const response = await fetch(
        'http://127.0.0.1:8000/api/payment/create-flight-checkout-session/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            flight_number,
            price,
            currency,
            order_id: orderId,
            booking_type: 'flight',
            customer_name: matchedBooking.fullName || currentUser.fullName || '',
            customer_phone: matchedBooking.phone || '',
            customer_email:
              matchedBooking.customerEmail ||
              matchedBooking.userEmail ||
              currentUser.email ||
              '',
            customer_dob: matchedBooking.dateOfBirth || '',
            gender: matchedBooking.gender || '',
            created_at: matchedBooking.createdAt || new Date().toLocaleString(),
            departure: flightDetails.departure || searchInfo.fromAirport || '',
            arrival: flightDetails.arrival || searchInfo.toAirport || '',
            departure_date: flightDetails.date || searchInfo.departureDate || '',
            passengers: searchInfo.passengers || '',
            flight_time: flightDetails.flight_time || '',
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Ошибка при создании платежной сессии для авиабилетов.'
        );
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(
          data.error || 'Сервер не вернул платежную сессию для авиабилетов.'
        );
      }
    } catch (error) {
      console.error('Ошибка при оплате авиабилетов:', error);
      alert(error.message || 'Произошла ошибка при оплате авиабилетов.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={handlePayment} disabled={loading}>
        {loading ? 'Перенаправление...' : 'Оплата авиабилетов'}
      </button>
    </div>
  );
}

export default FlightPayButton;