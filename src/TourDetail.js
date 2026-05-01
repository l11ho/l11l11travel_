import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const TourDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tour, setTour] = useState(null);

  useEffect(() => {
    const tours = [
      {
        id: 1,
        name: "Тур в Дананг",
        price: 1000,
        description: "Откройте для себя Дананг с его красивыми достопримечательностями.",
        schedule: "Главные достопримечательности Дананга",
        duration: "5 дней 4 ночи",
        startDate: "15/06/2026",
        startLocation: "Ханой"
      },
      {
        id: 2,
        name: "Тур в Нячанг",
        price: 900,
        description: "Откройте для себя Нячанг и его прекрасные пляжи.",
        schedule: "Главные достопримечательности Нячанга",
        duration: "4 дня 3 ночи",
        startDate: "20/06/2026",
        startLocation: "Хошимин"
      },
      {
        id: 3,
        name: "Тур в Ханой",
        price: 1200,
        description: "Откройте для себя столицу Ханой и её исторические памятники.",
        schedule: "Главные достопримечательности Ханоя",
        duration: "6 дней 5 ночей",
        startDate: "25/06/2026",
        startLocation: "Дананг"
      },
      {
        id: 4,
        name: "Тур в Японию",
        price: 2500,
        description: "Откройте для себя Японию и насладитесь прекрасным сезоном цветения сакуры.",
        schedule: "Токио - Киото - Осака - Фудзи",
        duration: "5 дней 4 ночи",
        startDate: "05/07/2026",
        startLocation: "Хошимин"
      },
      {
        id: 5,
        name: "Тур в Южную Корею",
        price: 1800,
        description: "Откройте для себя Южную Корею и её красивые достопримечательности.",
        schedule: "Сеул - остров Нами - Эверленд - башня Намсан",
        duration: "5 дней 4 ночи",
        startDate: "12/06/2026",
        startLocation: "Хошимин"
      },
      {
        id: 6,
        name: "Тур по Европе",
        price: 3500,
        description: "Откройте для себя Европу с её знаменитыми городами.",
        schedule: "Франция - Швейцария - Италия",
        duration: "6 дней 5 ночей",
        startDate: "25/06/2026",
        startLocation: "Ханой"
      },
    ];

    const selectedTour = tours.find((t) => t.id === parseInt(id));
    setTour(selectedTour);
  }, [id]);

  const handleBookNow = () => {
    navigate('/payment', { state: { tour } });
  };

  if (!tour) {
    return <p>Загрузка информации о туре...</p>;
  }

  return (
    <div className="tour-detail">
      <h2>Детали тура: {tour.name}</h2>
      <p>{tour.description}</p>
      <p><strong>Цена: {tour.price} USD</strong></p>
      <p><strong>Маршрут:</strong> {tour.schedule}</p>
      <p><strong>Продолжительность:</strong> {tour.duration}</p>
      <p><strong>Дата отправления:</strong> {tour.startDate}</p>
      <p><strong>Место отправления:</strong> {tour.startLocation}</p>

      <button onClick={handleBookNow}>Забронировать</button>
    </div>
  );
};

export default TourDetail;