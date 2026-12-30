import { useState } from 'react';
import { Link } from 'react-router';

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="navbar">
      <Link to="/" className="nav-brand" onClick={() => setOpen(false)}>
        <h2>TRANSPO</h2>
        <p>LOST &amp; FOUND PORTAL</p>
      </Link>

      <button className="burger-btn" onClick={() => setOpen(!open)}>
        {open ? '✕' : '☰'}
      </button>

      <nav className={open ? 'nav-links open' : 'nav-links'} onClick={() => setOpen(false)}>
        <Link to="/">Home</Link>
        <Link to="/items?type=lost">Lost Items</Link>
        <Link to="/items?type=found">Found Items</Link>
        <Link to="/items/new?type=lost">Report Lost Item</Link>
        <Link to="/items/new?type=found">Report Found Item</Link>
        <Link to="/claiming">Claiming</Link>
        <Link to="/vehicles">Vehicles</Link>
      </nav>
    </header>
  );
}