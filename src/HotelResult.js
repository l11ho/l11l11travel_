import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const API_URL = "http://127.0.0.1:8000/api/hotels/";

const fallbackImages = {
  1: "https://theempyreanhotel.com/storage/1-5.jpg",
  2: "https://img.cdn.level.travel/hotels/9081529/73b69362eeb4d7872c77d7bd0c73827a.jpg",
  3: "https://ik.imagekit.io/tvlk/apr-asset/TzEv3ZUmG4-4Dz22hvmO9NUDzw1DGCIdWl4oPtKumOg=/lodging/94000000/93840000/93839700/93839633/142b3756_z.jpg?tr=q-80,c-at_max,w-740,h-500&_src=imagekit",
};

const defaultImage =
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80";

const HotelResult = () => {
  const navigate = useNavigate();
  const locationHook = useLocation();
  const state = locationHook.state;

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortPriceAsc, setSortPriceAsc] = useState(false);
  const [expandedReviews, setExpandedReviews] = useState({});

  const selectedLocation = state?.location || "";
  const checkIn = state?.checkIn || "";
  const checkOut = state?.checkOut || "";
  const guests = state?.guests || "";

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Не удалось загрузить список из API.");
        }

        const data = await response.json();
        const apiHotels = Array.isArray(data) ? data : [];

        const savedRoomData =
          JSON.parse(localStorage.getItem("hotelRoomAvailability")) || {};

        const hotelsWithAvailability = apiHotels.map((hotel) => ({
          ...hotel,
          availableRooms:
            savedRoomData[hotel.id] !== undefined ? savedRoomData[hotel.id] : 10,
        }));

        setHotels(hotelsWithAvailability);
      } catch (err) {
        setError(err.message || "Произошла ошибка при загрузке данных об отелях.");
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, []);

  const filteredHotels = useMemo(() => {
    let result = hotels;

    if (selectedLocation) {
      result = result.filter((hotel) => {
        const locationText = String(hotel.location || "").toLowerCase();
        return locationText.includes(selectedLocation.toLowerCase());
      });
    }

    if (sortPriceAsc) {
      result = [...result].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      );
    }

    return result;
  }, [hotels, selectedLocation, sortPriceAsc]);

  const getHotelImage = (hotel) => {
    if (hotel.image && String(hotel.image).trim() !== "") {
      return hotel.image;
    }
    return fallbackImages[hotel.id] || defaultImage;
  };

  const handleChooseRoom = (hotel) => {
    if ((hotel.availableRooms ?? 10) <= 0) {
      alert("Свободных номеров больше нет.");
      return;
    }

    navigate("/hotel-customer-info", {
      state: {
        hotel,
        bookingInfo: {
          location: selectedLocation,
          checkIn,
          checkOut,
          guests,
        },
      },
    });
  };

  const getHotelReviews = (hotelName) => {
    const allReviews = JSON.parse(localStorage.getItem("hotelReviews")) || [];
    return allReviews.filter((review) => review.hotelName === hotelName);
  };

  const getAverageRating = (reviews) => {
    if (!reviews.length) return null;
    const total = reviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0
    );
    return (total / reviews.length).toFixed(1);
  };

  const renderStars = (rating) => {
    const rounded = Math.round(Number(rating || 0));
    return "★".repeat(rounded) + "☆".repeat(5 - rounded);
  };

  const toggleReviews = (hotelName) => {
    setExpandedReviews((prev) => ({
      ...prev,
      [hotelName]: !prev[hotelName],
    }));
  };

  if (!state) {
    return (
      <div style={{ padding: "40px" }}>
        <h2>Нет данных для поиска отелей.</h2>
        <button
          onClick={() => navigate("/hotel-booking")}
          style={{
            marginTop: "20px",
            padding: "12px 20px",
            border: "none",
            borderRadius: "10px",
            background: "#c96f0d",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Вернуться к поиску отелей
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f7f7f7",
        padding: "40px 20px",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h1
          style={{
            fontSize: "40px",
            fontWeight: "700",
            marginBottom: "10px",
          }}
        >
          Список отелей
        </h1>

        <p style={{ fontSize: "18px", color: "#555", marginBottom: "30px" }}>
          Место: <strong>{selectedLocation}</strong> | Дата заезда:{" "}
          <strong>{checkIn}</strong> | Дата выезда: <strong>{checkOut}</strong> | Количество гостей:{" "}
          <strong>{guests}</strong>
        </p>

        <div
          style={{
            marginBottom: "24px",
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => setSortPriceAsc(true)}
            style={{
              backgroundColor: "#2563eb",
              color: "#fff",
              border: "none",
              padding: "12px 20px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Сортировать по цене (по возрастанию)
          </button>

          <button
            onClick={() => setSortPriceAsc(false)}
            style={{
              backgroundColor: "#1d4ed8",
              color: "#fff",
              border: "none",
              padding: "12px 20px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Сбросить фильтр
          </button>
        </div>

        {loading && (
          <div
            style={{
              background: "#fff",
              padding: "30px",
              borderRadius: "16px",
              boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
            }}
          >
            Загрузка данных об отелях...
          </div>
        )}

        {!loading && error && (
          <div
            style={{
              background: "#fff",
              padding: "30px",
              borderRadius: "16px",
              boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
            }}
          >
            <p style={{ color: "red", marginBottom: "20px" }}>{error}</p>
            <button
              onClick={() => navigate("/hotel-booking")}
              style={{
                padding: "14px 20px",
                border: "none",
                borderRadius: "12px",
                background: "#c96f0d",
                color: "#fff",
                fontSize: "16px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Назад
            </button>
          </div>
        )}

        {!loading && !error && filteredHotels.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "24px",
            }}
          >
            {filteredHotels.map((hotel) => {
              const reviews = getHotelReviews(hotel.name);
              const averageRating = getAverageRating(reviews);
              const isExpanded = expandedReviews[hotel.name];
              const reviewsToShow = isExpanded
                ? [...reviews].reverse()
                : [...reviews].slice(-2).reverse();

              return (
                <div
                  key={hotel.id}
                  style={{
                    background: "#fff",
                    borderRadius: "18px",
                    overflow: "hidden",
                    boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
                  }}
                >
                  <img
                    src={getHotelImage(hotel)}
                    alt={hotel.name}
                    style={{
                      width: "100%",
                      height: "260px",
                      objectFit: "cover",
                      display: "block",
                    }}
                    onError={(e) => {
                      e.target.src = defaultImage;
                    }}
                  />

                  <div style={{ padding: "20px" }}>
                    <h3
                      style={{
                        fontSize: "24px",
                        fontWeight: "700",
                        marginBottom: "10px",
                      }}
                    >
                      {hotel.name}
                    </h3>

                    <p style={{ marginBottom: "8px", color: "#555" }}>
                      Адрес: {hotel.location}
                    </p>

                    <p style={{ marginBottom: "8px", color: "#555" }}>
                      Рейтинг: {hotel.rating} / 5
                    </p>

                    <p style={{ marginBottom: "8px", color: "#555" }}>
                      Отзывы пользователей:{" "}
                      {averageRating ? `${averageRating} / 5` : "Нет отзывов"}
                    </p>

                    <p style={{ marginBottom: "8px", color: "#555" }}>
                      Количество отзывов: {reviews.length}
                    </p>

                    <p style={{ marginBottom: "8px", color: "#555" }}>
                      Свободных номеров: {hotel.availableRooms}
                    </p>

                    <p
                      style={{
                        marginBottom: "16px",
                        color: "#c96f0d",
                        fontWeight: "700",
                        fontSize: "20px",
                      }}
                    >
                      {Number(hotel.price).toLocaleString("vi-VN")} USD / đêm
                    </p>

                    <button
                      onClick={() => handleChooseRoom(hotel)}
                      disabled={hotel.availableRooms <= 0}
                      style={{
                        width: "100%",
                        padding: "14px",
                        border: "none",
                        borderRadius: "12px",
                        background:
                          hotel.availableRooms <= 0 ? "#9ca3af" : "#c96f0d",
                        color: "#fff",
                        fontSize: "18px",
                        fontWeight: "700",
                        cursor:
                          hotel.availableRooms <= 0 ? "not-allowed" : "pointer",
                        marginBottom: "16px",
                      }}
                    >
                      {hotel.availableRooms <= 0
                        ? "Нет свободных номеров"
                        : "Выбрать отель"}
                    </button>

                    <div
                      style={{
                        borderTop: "1px solid #e5e7eb",
                        paddingTop: "16px",
                      }}
                    >
                      <h4
                        style={{
                          fontSize: "18px",
                          fontWeight: "700",
                          marginBottom: "12px",
                        }}
                      >
                        Отзывы гостей
                      </h4>

                      {reviews.length === 0 ? (
                        <p style={{ color: "#666", marginBottom: "10px" }}>
                          Пока нет отзывов.
                        </p>
                      ) : (
                        <>
                          {reviewsToShow.map((review) => (
                            <div
                              key={review.id}
                              style={{
                                background: "#f9fafb",
                                border: "1px solid #e5e7eb",
                                borderRadius: "12px",
                                padding: "12px",
                                marginBottom: "10px",
                              }}
                            >
                              <p
                                style={{
                                  margin: "0 0 6px 0",
                                  fontWeight: "700",
                                  color: "#111827",
                                }}
                              >
                                {review.userName}
                              </p>

                              <p
                                style={{
                                  margin: "0 0 6px 0",
                                  color: "#c96f0d",
                                  fontWeight: "700",
                                }}
                              >
                                {renderStars(review.rating)} ({review.rating}/5)
                              </p>

                              <p
                                style={{
                                  margin: "0 0 6px 0",
                                  color: "#374151",
                                  lineHeight: "1.5",
                                }}
                              >
                                {review.comment}
                              </p>

                              <small style={{ color: "#6b7280" }}>
                                {review.createdAt}
                              </small>
                            </div>
                          ))}

                          {reviews.length > 2 && (
                            <button
                              onClick={() => toggleReviews(hotel.name)}
                              style={{
                                width: "100%",
                                padding: "12px",
                                border: "none",
                                borderRadius: "10px",
                                background: isExpanded ? "#6b7280" : "#374151",
                                color: "#fff",
                                cursor: "pointer",
                                fontWeight: "600",
                                marginTop: "4px",
                              }}
                            >
                              {isExpanded
                                ? "Скрыть отзывы"
                                : "Показать все отзывы"}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && !error && filteredHotels.length === 0 && (
          <div
            style={{
              background: "#fff",
              padding: "30px",
              borderRadius: "16px",
              boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
            }}
          >
            <p style={{ fontSize: "20px", marginBottom: "20px" }}>
              Подходящих отелей не найдено <strong>{selectedLocation}</strong>.
            </p>

            <button
              onClick={() => navigate("/hotel-booking")}
              style={{
                padding: "14px 20px",
                border: "none",
                borderRadius: "12px",
                background: "#c96f0d",
                color: "#fff",
                fontSize: "16px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Найти заново
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelResult;