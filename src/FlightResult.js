import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const FlightResult = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const searchInfo = location.state?.searchInfo;

  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortPriceAsc, setSortPriceAsc] = useState(false);

  useEffect(() => {
    if (!searchInfo) {
      setLoading(false);
      return;
    }

    const fetchFlights = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('http://127.0.0.1:8000/api/flights/');
        if (!response.ok) {
          throw new Error('Не удалось загрузить список рейсов.');
        }

        const data = await response.json();
        const apiFlights = Array.isArray(data) ? data : [];

        const savedSeatData =
          JSON.parse(localStorage.getItem('flightSeatAvailability')) || {};

        const flightsWithSeats = apiFlights.map((flight) => {
          const flightKey = flight.id || flight.flight_number;
          return {
            ...flight,
            availableSeats:
              savedSeatData[flightKey] !== undefined
                ? savedSeatData[flightKey]
                : 10,
          };
        });

        setFlights(flightsWithSeats);
      } catch (err) {
        setError(err.message || 'Произошла ошибка при загрузке рейсов.');
      } finally {
        setLoading(false);
      }
    };

    fetchFlights();
  }, [searchInfo]);

  const filteredFlights = useMemo(() => {
    if (!searchInfo) return [];

    let result = flights.filter((flight) => {
      const departure = String(flight.departure || '').trim().toUpperCase();
      const arrival = String(flight.arrival || '').trim().toUpperCase();
      const date = String(flight.date || '').trim();

      return (
        departure === String(searchInfo.fromAirport || '').trim().toUpperCase() &&
        arrival === String(searchInfo.toAirport || '').trim().toUpperCase() &&
        date === String(searchInfo.departureDate || '').trim()
      );
    });

    if (sortPriceAsc) {
      result = [...result].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      );
    }

    return result;
  }, [flights, searchInfo, sortPriceAsc]);

  const handleBooking = (flight) => {
    if ((flight.availableSeats ?? 10) <= 0) {
      alert('Свободных мест больше нет.');
      return;
    }

    navigate('/passenger-info', {
      state: {
        flight,
        searchInfo,
      },
    });
  };

  if (!searchInfo) {
    return (
      <div className="flight-result-page">
        <h2>Нет данных для поиска рейсов</h2>
        <p>Вернитесь и выберите пункт вылета, пункт назначения и дату вылета.</p>
        <button onClick={() => navigate('/flight-booking')}>
          Вернуться к поиску рейсов
        </button>
      </div>
    );
  }

  if (loading) {
    return <p>Загрузка данных о рейсах...</p>;
  }

  if (error) {
    return (
      <div className="flight-result-page">
        <p>{error}</p>
        <button onClick={() => navigate('/flight-booking')}>
          Вернуться к поиску рейсов
        </button>
      </div>
    );
  }

  return (
    <div className="flight-result-page">
      <h2>Список рейсов</h2>

      <div
        style={{
          marginBottom: '24px',
          padding: '16px',
          background: '#f7f7f7',
          borderRadius: '12px',
        }}
      >
        <p><strong>Пункт вылета:</strong> {searchInfo.fromAirport}</p>
        <p><strong>Пункт прилета:</strong> {searchInfo.toAirport}</p>
        <p><strong>Дата вылета:</strong> {searchInfo.departureDate}</p>
        <p>
          <strong>Тип билета:</strong>{' '}
          {searchInfo.tripType === 'roundtrip'
            ? 'Туда и обратно'
            : 'В одну сторону'}
        </p>
        <p><strong>Количество пассажиров:</strong> {searchInfo.passengers}</p>
        {searchInfo.tripType === 'roundtrip' && searchInfo.returnDate && (
          <p><strong>Дата обратно вылета:</strong> {searchInfo.returnDate}</p>
        )}
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => setSortPriceAsc(true)}
          style={{
            backgroundColor: '#2563eb',
            color: '#fff',
            border: 'none',
            padding: '12px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            marginRight: '10px',
          }}
        >
          Сортировать по цене (по возрастанию)
        </button>

        <button
          onClick={() => setSortPriceAsc(false)}
          style={{
            backgroundColor: '#1d4ed8',
            color: '#fff',
            border: 'none',
            padding: '12px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
          }}
        >
          Сбросить фильтр
        </button>
      </div>

      {filteredFlights.length === 0 ? (
        <div>
          <p>Подходящих рейсов не найдено.</p>
          <button onClick={() => navigate('/flight-booking')}>
            Найти рейсы заново
          </button>
        </div>
      ) : (
        filteredFlights.map((flight) => (
          <div key={flight.id || flight.flight_number} className="flight-card">
            <p><strong>Рейс:</strong> {flight.flight_number}</p>
            <p><strong>Авиакомпания:</strong> {flight.airline}</p>
            <p><strong>Пункт вылета:</strong> {flight.departure}</p>
            <p><strong>Пункт назначения:</strong> {flight.arrival}</p>
            <p><strong>Дата вылета:</strong> {flight.date}</p>
            {flight.flight_time && (
              <p><strong>Время вылета:</strong> {flight.flight_time}</p>
            )}
            <p><strong>Цена билета:</strong> {flight.price} USD</p>
            <p><strong>Свободных мест:</strong> {flight.availableSeats}</p>

            <button
              onClick={() => handleBooking(flight)}
              disabled={flight.availableSeats <= 0}
              style={{
                backgroundColor: flight.availableSeats <= 0 ? '#9ca3af' : '',
                cursor: flight.availableSeats <= 0 ? 'not-allowed' : 'pointer',
              }}
            >
              {flight.availableSeats <= 0
                ? 'Нет свободных мест'
                : 'Забронировать билет'}
            </button>
            <hr />
          </div>
        ))
      )}
    </div>
  );
};

export default FlightResult;