import React from 'react';
import { useNavigate } from 'react-router-dom';

const InternationalTours = () => {
  const navigate = useNavigate();

  const tours = [
    {
      id: 4,
      name: "Тур в Японию",
      price: 2500,
      description: "Исследуйте Японию и насладитесь прекрасным сезоном цветения сакуры.",
      image: "https://nippontravel.vn/wp-content/uploads/2023/12/Tokyo-1.jpg"
    },
    {
      id: 5,
      name: "Тур в Южную Корею",
      price: 1800,
      description: "Откройте для себя Сеул и его известные достопримечательности.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQyPMQNDChxbUdoZ934Q-7XceqftXr_q7zDQ&s"
    },
    {
      id: 6,
      name: "Тур по Европе",
      price: 3500,
      description: "Посетите знаменитые города и насладитесь архитектурой Европы.",
      image: "https://baohiemaaa.com.vn/wp-content/uploads/2025/02/du-lich-chau-au-he.jpg"
    }
  ];

  const handleSelectTour = (tourId) => {
    navigate(`/tour/${tourId}`);
  };

  return (
    <div className="tour-list">
      <h2>Зарубежные туры</h2>

      <div className="tour-cards">
        {tours.map((tour) => (
          <div key={tour.id} className="tour-card">
            <img src={tour.image} alt={tour.name} className="tour-image" />

            <div className="tour-details">
              <h3>{tour.name}</h3>
              <p>{tour.description}</p>
              <p><strong>Цена: {tour.price} USD</strong></p>

              <button
                className="btn-select"
                onClick={() => handleSelectTour(tour.id)}
              >
                Выбрать тур
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InternationalTours;