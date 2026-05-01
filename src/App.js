import React from 'react';
import './styles.css';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ChatBox from './ChatBox';

import TourList from './TourList';
import TourDetail from './TourDetail';
import PaymentForm from './PaymentForm';
import Navbar from './Navbar';
import TourSelection from './TourSelection';
import DomesticTours from './DomesticTours';
import InternationalTours from './InternationalTours';
import Login from './Login';
import Signup from './Signup';
import MyBookings from './MyBookings';
import FlightBooking from './FlightBooking';
import FlightResult from './FlightResult';
import PassengerInfo from './PassengerInfo';
import HotelBooking from './HotelBooking';
import HotelResult from './HotelResult';
import HotelCustomerInfo from './HotelCustomerInfo';
import SuccessPage from './SuccessPage';


function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<TourList />} />
        <Route path="/tour-selection" element={<TourSelection />} />
        <Route path="/domestic-tours" element={<DomesticTours />} />
        <Route path="/international-tours" element={<InternationalTours />} />
        <Route path="/tour/:id" element={<TourDetail />} />
        <Route path="/payment" element={<PaymentForm />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/flight-booking" element={<FlightBooking />} />
        <Route path="/flight-result" element={<FlightResult />} />
        <Route path="/passenger-info" element={<PassengerInfo />} />
        <Route path="/hotel-booking" element={<HotelBooking />} />
        <Route path="/hotel-results" element={<HotelResult />} />
        <Route path="/hotel-customer-info" element={<HotelCustomerInfo />} />
        <Route path="/success" element={<SuccessPage />} />
      </Routes>

      <ChatBox />
    </Router>
  );
}

export default App;