import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { api, getErrorMessage } from '../Api';
import { Form } from '../components/Form';
import type { ItemInput, Vehicle } from '../types';

export default function Report() {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') === 'found' ? 'found' : 'lost';
  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [error, setError] = useState('');

  async function loadVehicles() {
    try {
      const data = await api.getVehicles();
      setVehicles(data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    loadVehicles();
  }, []);

  async function handleSubmit(data: ItemInput) {
    try {
      setError('');
      await api.createItem(data);
      navigate('/items?type=' + data.report_type);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <main className="page">
      <h1 className="page-title center">
        {type === 'found' ? 'Report a Found Item' : 'Report a Lost Item'}
      </h1>
      <Form
        key={type}
        vehicles={vehicles}
        reportType={type}
        error={error}
        onSubmit={handleSubmit}
      />
    </main>
  );
}