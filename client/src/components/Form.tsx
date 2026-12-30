import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { Item, ItemInput, Vehicle } from '../types';

type FormProps = {
  vehicles: Vehicle[];
  reportType?: 'lost' | 'found';
  item?: Item;
  error?: string;
  onSubmit: (data: ItemInput) => void;
};

export function Form({ vehicles, reportType = 'lost', item, error, onSubmit }: FormProps) {
  const [itemName, setItemName] = useState(item ? item.item_name : '');
  const [type, setType] = useState<'lost' | 'found'>(item ? item.report_type : reportType);
  const [category, setCategory] = useState(item ? item.category : '');
  const [description, setDescription] = useState(item ? item.description : '');
  const [vehicleId, setVehicleId] = useState(item ? String(item.vehicle_id) : '');
  const [dateReported, setDateReported] = useState(
    item && item.date_reported ? item.date_reported.slice(0, 10) : ''
  );
  const [imageUrl, setImageUrl] = useState(item && item.image_url ? item.image_url : '');
  const [itemStatus, setItemStatus] = useState<'open' | 'claimed'>(
    item ? item.item_status : 'open'
  );
  const [reporterName, setReporterName] = useState(item ? item.reporter_name : '');
  const [reporterContact, setReporterContact] = useState(item ? item.reporter_contact : '');

  function handlePhoto(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(String(reader.result));
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({
      vehicle_id: Number(vehicleId),
      report_type: type,
      item_name: itemName,
      category: category,
      description: description,
      image_url: imageUrl,
      reporter_name: reporterName,
      reporter_contact: reporterContact,
      item_status: itemStatus,
      date_reported: dateReported,
    });
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {error && <p className="error">{error}</p>}

      <label>Item Name</label>
      <input
        placeholder="e.g. Black backpack"
        value={itemName}
        onChange={(e) => setItemName(e.target.value)}
        required
      />

      <label>Type</label>
      <select
        value={type}
        onChange={(e) => {
          if (e.target.value === 'found') {
            setType('found');
          } else {
            setType('lost');
          }
        }}
      >
        <option value="lost">Lost</option>
        <option value="found">Found</option>
      </select>

      <label>Category</label>
      <select value={category} onChange={(e) => setCategory(e.target.value)} required>
        <option value="">Please Select</option>
        <option value="Bag">Bag</option>
        <option value="Phone">Phone</option>
        <option value="Wallet">Wallet</option>
        <option value="ID / Card">ID / Card</option>
        <option value="Keys">Keys</option>
        <option value="Umbrella">Umbrella</option>
        <option value="Clothing">Clothing</option>
        <option value="Other">Other</option>
      </select>

      <label>Description</label>
      <textarea
        placeholder="Describe the item here."
        rows={4}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
      />

      <label>Vehicle</label>
      <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} required>
        <option value="">Select Vehicle</option>
        {vehicles.map((v) => (
          <option key={v.vehicle_id} value={v.vehicle_id}>
            {v.vehicle_type} - {v.plate_number} ({v.route_name})
          </option>
        ))}
      </select>

      <label>Date</label>
      <input
        type="date"
        value={dateReported}
        onChange={(e) => setDateReported(e.target.value)}
        required
      />

      <label>Photo</label>
      <div className="photo-box">
        <p>Upload Photo</p>
        <input type="file" accept="image/*" onChange={handlePhoto} />
        {imageUrl && (
          <img src={imageUrl} alt="Preview" className="photo-preview" />
        )}
      </div>

      <label>Status</label>
      <select
        value={itemStatus}
        onChange={(e) => {
          if (e.target.value === 'claimed') {
            setItemStatus('claimed');
          } else {
            setItemStatus('open');
          }
        }}
      >
        <option value="open">Open</option>
        <option value="claimed">Claimed</option>
      </select>

      <hr className="form-line" />
      <h3 className="form-subtitle">Reporter Information</h3>

      <label>Full Name</label>
      <input
        placeholder="Enter your full name"
        value={reporterName}
        onChange={(e) => setReporterName(e.target.value)}
        required
      />

      <label>Contact Number</label>
      <input
        placeholder="e.g. 09123456789"
        value={reporterContact}
        onChange={(e) => setReporterContact(e.target.value)}
        required
      />

      <button type="submit">{item ? 'Update' : 'Submit'}</button>
    </form>
  );
}