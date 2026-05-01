import React from 'react';
import { useNavigate } from 'react-router-dom';

const DomesticTours = () => {
  const navigate = useNavigate();

  const tours = [
    {
      id: 1,
      name: "Тур в Дананг",
      price: 1000,
      description: "Исследуйте Дананг и его прекрасные туристические достопримечательности.",
      image: "https://storage.googleapis.com/blogvxr-uploads/2025/08/63d326e0-dia-diem-du-lich-da-nang-8676989-1250x715.jpg"
    },
    {
      id: 2,
      name: "Тур в Нячанг",
      price: 900,
      description: "Исследуйте Нячанг, красивые пляжи.",
      image: "https://cdnen.thesaigontimes.vn/wp-content/uploads/2023/04/An-aerial-view-of-the-glittering-coastal-city-of-Nha-Trang.jpg"
    },
    {
      id: 3,
      name: "Тур в Ханой",
      price: 1200,
      description: "Исследуйте Ханой,столицу страны и его историческую архитектуру.",
      image: "https://s-aicmscdn.vietnamhoinhap.vn/vnhn-media/25/12/30/dia-diem-du-lich-o-ha-noi-1_695338349873b.jpg"
    }
  ];

  const handleSelectTour = (tourId) => {
    navigate(`/tour/${tourId}`);
  };

  return (
    <div className="tour-list">
      <h2>Тур по стране</h2>

      <div className="tour-cards">
        {tours.map((tour) => (
          <div key={tour.id} className="tour-card">
            <img src={tour.image} alt={tour.name} className="tour-image" />

            <div className="tour-details">
              <h3>{tour.name}</h3>
              <p>{tour.description}</p>
              <p><strong>Giá: {tour.price} USD</strong></p>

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

export default DomesticTours;