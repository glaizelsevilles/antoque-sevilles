import { Link } from 'react-router';

export function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="nav-brand">
        <h2>TRANSPO</h2>
        <p>LOST &amp; FOUND PORTAL</p>
      </Link>

      <nav className="nav-links">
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