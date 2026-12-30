import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../Api';
import type { Item } from '../types';
import banner1 from '../assets/banner1.png';
import banner2 from '../assets/banner2.png';
import banner3 from '../assets/banner3.png';

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadItems() {
    try {
      const data = await api.getItems();
      setItems(data);
    } catch {
      setError('Could not load items from the server.');
    }
    setLoading(false);
  }

  useEffect(() => {
    loadItems();
  }, []);

  const total = loading ? '...' : items.length;
  const lost = loading ? '...' : items.filter((i) => i.report_type === 'lost').length;
  const found = loading ? '...' : items.filter((i) => i.report_type === 'found').length;
  const claimed = loading ? '...' : items.filter((i) => i.item_status === 'claimed').length;

  return (
    <main>
     <div className="hero">
    <div className="hero-slides">
        <img src={banner1} alt="Banner 1" />
        <img src={banner2} alt="Banner 2" />
        <img src={banner3} alt="Banner 3" />
      </div>

  <div className="hero-text">
    <h1>Bus and Van Lost &amp; Found</h1>
    <p>
      Browse active lost and found reports or submit one to help return a lost
      item quickly and easily.
    </p>
  </div>
</div>

      <div className="home-content">
        {error && <p className="error">{error}</p>}

        <div className="stats">
          <div className="stat-card">
            <strong>{total}</strong>
            <span>Total Items</span>
          </div>
          <div className="stat-card">
            <strong>{lost}</strong>
            <span>Total Lost</span>
          </div>
          <div className="stat-card">
            <strong>{found}</strong>
            <span>Total Found</span>
          </div>
          <div className="stat-card">
            <strong>{claimed}</strong>
            <span>Claimed</span>
          </div>
        </div>

        <div className="home-actions">
          <Link to="/items?type=lost" className="btn-browse">Browse Lost Items</Link>
          <Link to="/items?type=found" className="btn-browse">Browse Found Items</Link>
          <Link to="/items/new?type=lost" className="btn-report">Report a Lost Item</Link>
          <Link to="/items/new?type=found" className="btn-report">Report a Found Item</Link>
        </div>
      </div>
    </main>
  );
}