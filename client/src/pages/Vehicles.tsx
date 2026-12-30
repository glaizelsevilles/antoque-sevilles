import { useEffect, useState, type FormEvent } from 'react';
import { api, getErrorMessage } from '../Api';
import type { Vehicle } from '../types';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewing, setViewing] = useState<Vehicle | null>(null);
  const [vehicleType, setVehicleType] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [routeName, setRouteName] = useState('');


  const perPage = 5;
  const totalPages = Math.ceil(vehicles.length / perPage) || 1;
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const shownVehicles = vehicles.slice(start, end);

  async function loadVehicles() {
    try {
      const data = await api.getVehicles();
      setVehicles(data);
      setError('');
    } catch (err) {
      setVehicles([]);
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadVehicles();
  }, []);

  function startEdit(v: Vehicle) {
    setViewing(null);
    setEditingId(v.vehicle_id);
    setVehicleType(v.vehicle_type);
    setPlateNumber(v.plate_number);
    setRouteName(v.route_name);
    setError('');
  }

  function clearForm() {
    setEditingId(null);
    setVehicleType('');
    setPlateNumber('');
    setRouteName('');
    setError('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      setError('');
      const data = {
        vehicle_type: vehicleType,
        plate_number: plateNumber,
        route_name: routeName,
      };

      if (editingId) {
        await api.updateVehicle(editingId, data);
      } else {
        await api.createVehicle(data);
        setPage(1);
      }

      clearForm();
      await loadVehicles();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this vehicle?')) return;
    try {
      setError('');
      await api.deleteVehicle(id);
      if (editingId === id) {
        clearForm();
      }
      if (viewing && viewing.vehicle_id === id) {
        setViewing(null);
      }
      if (shownVehicles.length === 1 && page > 1) {
        setPage(page - 1);
      }
      await loadVehicles();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <main className="page">
      <h1 className="page-title">Vehicles</h1>

      <form className="vehicle-form" onSubmit={handleSubmit}>
        {error && <p className="error">{error}</p>}

        <div className="vehicle-row">
          <div className="vehicle-field">
            <label>Vehicle Type</label>
            <input
              placeholder="e.g. Bus, Van, Jeepney, Tricycle"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              required
            />
          </div>

          <div className="vehicle-field">
            <label>Plate Number</label>
            <input
              placeholder="e.g. ABC-1234"
              value={plateNumber}
              onChange={(e) => setPlateNumber(e.target.value)}
              required
            />
          </div>

          <div className="vehicle-field">
            <label>Route Name</label>
            <input
              placeholder="e.g. Main Terminal - Downtown"
              value={routeName}
              onChange={(e) => setRouteName(e.target.value)}
              required
            />
          </div>

          <div className="vehicle-btns">
            <button type="submit" className="btn-teal">
              {editingId ? 'Save Changes' : 'Add Vehicle'}
            </button>
            {editingId && (
              <button type="button" className="btn-gray" onClick={clearForm}>
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      {viewing && (
        <div className="vehicle-form">
          <p><strong>ID:</strong> {viewing.vehicle_id}</p>
          <p><strong>Type:</strong> {viewing.vehicle_type}</p>
          <p><strong>Plate Number:</strong> {viewing.plate_number}</p>
          <p><strong>Route:</strong> {viewing.route_name}</p>
          <p>
            <strong>Added:</strong>{' '}
            {viewing.created_at ? String(viewing.created_at).slice(0, 10) : '-'}
          </p>
          <button type="button" className="btn-gray" onClick={() => setViewing(null)}>
            Close
          </button>
        </div>
      )}

      <div className="claims-box">
        <div className="table-wrap">
          <table className="claims-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Plate Number</th>
                <th>Route</th>
                <th>Added</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5}>Loading...</td>
                </tr>
              )}
              {!loading && !error && vehicles.length === 0 && (
                <tr>
                  <td colSpan={5}>No vehicles yet.</td>
                </tr>
              )}
              {!loading &&
                shownVehicles.map((v) => (
                  <tr key={v.vehicle_id}>
                    <td>{v.vehicle_type}</td>
                    <td>{v.plate_number}</td>
                    <td>{v.route_name}</td>
                    <td>{v.created_at ? String(v.created_at).slice(0, 10) : '-'}</td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn-orange"
                          onClick={() => setViewing(v)}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          className="btn-gray"
                          onClick={() => startEdit(v)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-red"
                          onClick={() => handleDelete(v.vehicle_id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="claims-footer">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="page-btns">
            <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
              Prev
            </button>
            <button type="button" disabled={page === totalPages} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}