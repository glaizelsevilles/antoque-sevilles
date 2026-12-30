import { Link } from 'react-router';
import type { Item } from '../types';

type CardProps = {
  item: Item;
};

export function Card({ item }: CardProps) {
  return (
    <div className="card">
      {item.image_url ? (
        <img src={item.image_url} alt={item.item_name} className="card-img" />
      ) : (
        <div className="card-no-img">No Image</div>
      )}

      <div className="card-info">
        <p className="card-meta">
          {item.report_type} • {item.category} • {item.item_status}
        </p>
        <h3>{item.item_name}</h3>
        <p><strong>Vehicle ID:</strong> {item.vehicle_id}</p>
        <p><strong>Date:</strong> {item.date_reported ? item.date_reported.slice(0, 10) : '-'}</p>

        <Link to={'/items/' + item.item_id} className="card-btn">
          View Details
        </Link>
      </div>
    </div>
  );
}