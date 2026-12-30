import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api, getErrorMessage } from '../Api';
import { Card } from '../components/Card';
import type { Item } from '../types';

export default function Items() {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') === 'found' ? 'found' : 'lost';

  const [items, setItems] = useState<Item[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadItems() {
    setLoading(true);
    try {
      const data = await api.getItems(type, status, search);
      setItems(data);
      setError('');
    } catch (err) {
      setItems([]);
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadItems();
  }, [type, status, search]);

  return (
    <main className="items-page">
      <h1 className="page-title">{type === 'found' ? 'Found Items' : 'Lost Items'}</h1>

      <div className="filters">
        <input
          placeholder="Search item..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="open">Open</option>
          <option value="claimed">Claimed</option>
        </select>
      </div>

      {error && (
        <div className="status-box">
          <p className="error">{error}</p>
        </div>
      )}

      {loading && !error && <div className="status-box">Loading...</div>}

      {!loading && !error && items.length === 0 && (
        <div className="status-box">No items found.</div>
      )}

      <div className="card-list">
        {items.map((item) => (
          <Card key={item.item_id} item={item} />
        ))}
      </div>
    </main>
  );
}