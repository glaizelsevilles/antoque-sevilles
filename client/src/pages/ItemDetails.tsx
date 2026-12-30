import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api, getErrorMessage } from '../Api';
import { Form } from '../components/Form';
import type { Item, ItemInput, Vehicle } from '../types';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState<Item | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [proof, setProof] = useState('');
  const [claimError, setClaimError] = useState('');
  const [message, setMessage] = useState('');

  async function loadData() {
    try {
      const itemData = await api.getItem(Number(id));
      const vehicleData = await api.getVehicles();
      setItem(itemData);
      setVehicles(vehicleData);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, [id]);

  async function handleUpdate(data: ItemInput) {
    if (!item) return;
    try {
      setError('');
      await api.updateItem(item.item_id, data);
      setEditing(false);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete() {
    if (!item) return;
    if (!window.confirm('Delete this item?')) return;
    try {
      await api.deleteItem(item.item_id);
      navigate('/items?type=' + item.report_type);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleClaim(e: FormEvent) {
    e.preventDefault();
    if (!item) return;
    try {
      setClaimError('');
      setMessage('');
      await api.createClaim({
        item_id: item.item_id,
        claimant_name: name,
        claimant_contact: contact,
        proof_description: proof,
        claim_status: 'pending',
      });
      setName('');
      setContact('');
      setProof('');
      setMessage('Claim submitted!');
    } catch (err) {
      setClaimError(getErrorMessage(err));
    }
  }

  if (loading) return <main className="page"><p>Loading...</p></main>;
  if (!item) return <main className="page"><p className="error">{error || 'Item not found.'}</p></main>;

  const vehicle = vehicles.find((v) => v.vehicle_id === item.vehicle_id);

  return (
    <main className="page">
      <Link to={'/items?type=' + item.report_type} className="back-link">
        &larr; Back to list
      </Link>

      {error && <p className="error">{error}</p>}

      {editing ? (
        <div>
          <h1 className="page-title center">Edit Item</h1>
          <Form vehicles={vehicles} item={item} error={error} onSubmit={handleUpdate} />
          <div className="center">
            <button type="button" className="btn-gray" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="detail-box">
          {item.image_url ? (
            <img src={item.image_url} alt={item.item_name} className="detail-img" />
          ) : (
            <div className="detail-no-img">No Image</div>
          )}

          <div className="detail-info">
            <h1 className="page-title">{item.item_name}</h1>
            <p><strong>Type:</strong> {item.report_type}</p>
            <p><strong>Category:</strong> {item.category}</p>
            <p><strong>Status:</strong> {item.item_status}</p>
            <p><strong>Date:</strong> {item.date_reported ? item.date_reported.slice(0, 10) : '-'}</p>
            <p><strong>Description:</strong> {item.description}</p>
            <p>
              <strong>Vehicle:</strong>{' '}
              {vehicle ? vehicle.vehicle_type + ' - ' + vehicle.plate_number : '-'}
            </p>
            <p>
              <strong>Route:</strong> {vehicle ? vehicle.route_name : '-'}
            </p>
           <p><strong>Reporter Name:</strong> {item.reporter_name}</p>
            <p><strong>Contact Number:</strong> {item.reporter_contact}</p>

            <div className="actions">
              <button type="button" className="btn-teal" onClick={() => setEditing(true)}>Edit</button>
              <button type="button" className="btn-red" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {!editing && item.report_type === 'found' && item.item_status !== 'claimed' && (
        <div className="claim-box">
          <h2>Claim This Item</h2>
          {message && <p className="success">{message}</p>}
          {claimError && <p className="error">{claimError}</p>}
          <form className="form" onSubmit={handleClaim}>
            <input placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input placeholder="Contact number" value={contact} onChange={(e) => setContact(e.target.value)} required />
            <textarea placeholder="Proof of ownership" rows={3} value={proof} onChange={(e) => setProof(e.target.value)} required />
            <button type="submit">Submit Claim</button>
          </form>
        </div>
      )}
    </main>
  );
}