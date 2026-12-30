import { BrowserRouter, Route, Routes } from 'react-router';
import './App.css';
import { Navbar } from './components/Navbar';
import Home from './pages/Home';
import Items from './pages/Items';
import Report from './pages/Report';
import ItemDetails from './pages/ItemDetails';
import Claims from './pages/Claims';
import Vehicles from './pages/Vehicles';
export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/items" element={<Items />} />
        <Route path="/items/new" element={<Report />} />
        <Route path="/items/:id" element={<ItemDetails />} />
        <Route path="/claiming" element={<Claims />} />
        <Route path="/vehicles" element={<Vehicles />} />
      </Routes>
    </BrowserRouter>
  );
}