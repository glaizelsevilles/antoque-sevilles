import { useEffect, useState, type FormEvent } from 'react';
import { api, getErrorMessage } from '../Api';
import type { Claim, Item } from '../types';

export default function Claims() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  const [editingClaim, setEditingClaim] = useState<Claim | null>(null);
  const [editName, setEditName] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editProof, setEditProof] = useState('');
  const [editStatus, setEditStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');

  const perPage = 5;
  const totalPages = Math.ceil(claims.length / perPage) || 1;
  const shownClaims = claims.slice((page - 1) * perPage, page * perPage);

  async function loadData() {
    try {
      const claimData = await api.getClaims();
      const itemData = await api.getItems();
      setClaims(claimData);
      setItems(itemData);
      setError('');
    } catch (err) {
      setClaims([]);
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function startEdit(c: Claim) {
    setEditingClaim(c);
    setEditName(c.claimant_name);
    setEditContact(c.claimant_contact);
    setEditProof(c.proof_description);
    setEditStatus(c.claim_status);
  }

  async function handleUpdate(e: FormEvent) {
    e.preventDefault();
    if (!editingClaim) return;
    try {
      setError('');
      await api.updateClaim(editingClaim.claim_id, {
        item_id: editingClaim.item_id,
        claimant_name: editName,
        claimant_contact: editContact,
        proof_description: editProof,
        claim_status: editStatus,
      });
      setEditingClaim(null);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function changeStatus(c: Claim, newStatus: 'approved' | 'rejected') {
    try {
      setError('');
      await api.updateClaim(c.claim_id, {
        item_id: c.item_id,
        claimant_name: c.claimant_name,
        claimant_contact: c.claimant_contact,
        proof_description: c.proof_description,
        claim_status: newStatus,
      });
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this claim?')) return;
    try {
      setError('');
      await api.deleteClaim(id);
      if (shownClaims.length === 1 && page > 1) {
        setPage(page - 1);
      }
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function getItemName(id: number) {
    const found = items.find((i) => i.item_id === id);
    return found ? found.item_name : 'Item #' + id;
  }

  return (
    <main className="page">
      <h1 className="page-title">Claims</h1>

      {editingClaim && (
        <form className="form" onSubmit={handleUpdate}>
          <h3 className="form-subtitle">Edit Claim #{editingClaim.claim_id}</h3>
          {error && <p className="error">{error}</p>}

          <label>Full Name</label>
          <input value={editName} onChange={(e) => setEditName(e.target.value)} required />

          <label>Contact Number</label>
          <input value={editContact} onChange={(e) => setEditContact(e.target.value)} required />

          <label>Proof of Ownership</label>
          <textarea rows={3} value={editProof} onChange={(e) => setEditProof(e.target.value)} required />

          <label>Status</label>
          <select
            value={editStatus}
            onChange={(e) => {
              if (e.target.value === 'approved' || e.target.value === 'rejected') {
                setEditStatus(e.target.value);
              } else {
                setEditStatus('pending');
              }
            }}
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <button type="submit">Save Changes</button>
          <button type="button" className="btn-gray" onClick={() => setEditingClaim(null)}>
            Cancel
          </button>
        </form>
      )}

      <div className="claims-box">
        <div>
          {error && !editingClaim && <p className="error">{error}</p>}

          <div className="table-wrap">
            <table className="claims-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Contact</th>
                  <th>Item</th>
                  <th>Proof</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={7}>Loading...</td>
                  </tr>
                )}
                {!loading && !error && claims.length === 0 && (
                  <tr>
                    <td colSpan={7}>No claims yet.</td>
                  </tr>
                )}
                {!loading &&
                  shownClaims.map((c) => {
                    const status = c.claim_status ? c.claim_status.toLowerCase() : 'pending';

                    return (
                      <tr key={c.claim_id}>
                        <td>{c.claimant_name}</td>
                        <td>{c.claimant_contact}</td>
                        <td>{getItemName(c.item_id)}</td>
                        <td>{c.proof_description}</td>
                        <td>{c.date_claimed ? String(c.date_claimed).slice(0, 10) : '-'}</td>
                        <td>{status}</td>
                        <td>
                          <div className="actions">
                            <button type="button" className="btn-teal" onClick={() => startEdit(c)}>
                              Edit
                            </button>
                            {status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  className="btn-green"
                                  onClick={() => changeStatus(c, 'approved')}
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  className="btn-orange"
                                  onClick={() => changeStatus(c, 'rejected')}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              className="btn-red"
                              onClick={() => handleDelete(c.claim_id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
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