import React, { useEffect, useState } from 'react';

const SuccessPage = () => {
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    let savedOrderId = localStorage.getItem('latestOrderId');

    if (!savedOrderId) {
      savedOrderId = `DH${Date.now()}`;
      localStorage.setItem('latestOrderId', savedOrderId);
    }

    setOrderId(savedOrderId);

    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    const roomAvailability =
      JSON.parse(localStorage.getItem('hotelRoomAvailability')) || {};
    const flightSeatAvailability =
      JSON.parse(localStorage.getItem('flightSeatAvailability')) || {};

    let hotelAlreadyUpdated = false;
    let flightAlreadyUpdated = false;

    const updatedBookings = bookings.map((booking) => {
      if (booking.orderId === savedOrderId) {
        if (
          booking.type === 'hotel' &&
          booking.status !== 'Оплачено' &&
          !hotelAlreadyUpdated
        ) {
          const hotelId = booking.hotelId;

          if (hotelId !== undefined && hotelId !== null) {
            const currentRooms =
              roomAvailability[hotelId] !== undefined
                ? roomAvailability[hotelId]
                : 10;

            if (currentRooms > 0) {
              roomAvailability[hotelId] = currentRooms - 1;
            }
          }

          hotelAlreadyUpdated = true;
        }

        if (
          booking.type === 'flight' &&
          booking.status !== 'Оплачено' &&
          !flightAlreadyUpdated
        ) {
          const flightKey =
            booking.flightId ||
            booking.flightDetails?.id ||
            booking.flightDetails?.flight_number ||
            booking.itemName;

          if (flightKey) {
            const currentSeats =
              flightSeatAvailability[flightKey] !== undefined
                ? flightSeatAvailability[flightKey]
                : 10;

            if (currentSeats > 0) {
              flightSeatAvailability[flightKey] = currentSeats - 1;
            }
          }

          flightAlreadyUpdated = true;
        }

        return {
          ...booking,
          status: 'Оплачено',
        };
      }

      return booking;
    });

    localStorage.setItem('bookings', JSON.stringify(updatedBookings));
    localStorage.setItem(
      'hotelRoomAvailability',
      JSON.stringify(roomAvailability)
    );
    localStorage.setItem(
      'flightSeatAvailability',
      JSON.stringify(flightSeatAvailability)
    );
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f7f7f7',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px 20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '600px',
          background: '#fff',
          borderRadius: '20px',
          padding: '40px 30px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '90px',
            height: '90px',
            margin: '0 auto 24px',
            borderRadius: '50%',
            backgroundColor: '#22c55e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: '48px',
            fontWeight: '700',
          }}
        >
          ✓
        </div>

        <h1
          style={{
            fontSize: '32px',
            fontWeight: '700',
            marginBottom: '16px',
            color: '#111827',
          }}
        >
          Оплата прошла успешно!
        </h1>

        <p
          style={{
            fontSize: '20px',
            color: '#374151',
            marginBottom: '12px',
          }}
        >
          Номер вашего заказа:
        </p>

        <p
          style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#2563eb',
            marginBottom: '28px',
          }}
        >
          {orderId}
        </p>

        <button
          onClick={() => (window.location.href = '/my-bookings')}
          style={{
            padding: '14px 24px',
            border: 'none',
            borderRadius: '12px',
            background: '#c96f0d',
            color: '#fff',
            fontSize: '16px',
            fontWeight: '700',
            cursor: 'pointer',
          }}
        >
          Посмотреть мои бронирования
        </button>
      </div>
    </div>
  );
};

export default SuccessPage;