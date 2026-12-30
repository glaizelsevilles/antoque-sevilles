import fs from 'fs';
import { Router, type NextFunction, type Request, type Response } from 'express';
import mysql, { type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';

const router = Router();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});


interface DeletedIds {
  vehicles: number[];
  items: number[];
  claims: number[];
}

const deleted: DeletedIds = { vehicles: [], items: [], claims: [] };

if (fs.existsSync('deleted.json')) {
  const fileText = fs.readFileSync('deleted.json', 'utf-8').trim();
  if (fileText) {
    const saved = JSON.parse(fileText) as DeletedIds;
    deleted.vehicles = saved.vehicles || [];
    deleted.items = saved.items || [];
    deleted.claims = saved.claims || [];
  }
}

// Database row types
interface Vehicle extends RowDataPacket {
  vehicle_id: number;
  vehicle_type: string;
  plate_number: string;
  route_name: string;
  created_at: string;
}

interface Item extends RowDataPacket {
  item_id: number;
  vehicle_id: number;
  report_type: 'lost' | 'found';
  item_name: string;
  category: string;
  description: string;
  image_url: string | null;
  reporter_name: string;
  reporter_contact: string;
  item_status: 'open' | 'claimed';
  date_reported: string;
}

interface Claim extends RowDataPacket {
  claim_id: number;
  item_id: number;
  claimant_name: string;
  claimant_contact: string;
  proof_description: string;
  claim_status: 'pending' | 'approved' | 'rejected';
  date_claimed: string;
}


interface VehicleBody {
  vehicle_type?: string;
  plate_number?: string;
  route_name?: string;
}

interface ItemBody {
  vehicle_id?: number;
  report_type?: string;
  item_name?: string;
  category?: string;
  description?: string;
  image_url?: string;
  reporter_name?: string;
  reporter_contact?: string;
  item_status?: string;
  date_reported?: string;
}

interface ClaimBody {
  item_id?: number;
  claimant_name?: string;
  claimant_contact?: string;
  proof_description?: string;
  claim_status?: string;
}




router.get('/vehicles', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.query<Vehicle[]>('SELECT * FROM vehicles ORDER BY vehicle_id DESC');
    const active = rows.filter((v) => !deleted.vehicles.includes(v.vehicle_id));
    res.status(200).json(active);
  } catch (err) {
    next(err);
  }
});


router.get('/vehicles/:id', async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (isNaN(id) || id <= 0) {
    res.status(400).json({ message: 'Invalid vehicle ID.' });
    return;
  }
  if (deleted.vehicles.includes(id)) {
    res.status(404).json({ message: 'Vehicle not found.' });
    return;
  }

  try {
    const [rows] = await db.query<Vehicle[]>('SELECT * FROM vehicles WHERE vehicle_id = ?', [id]);
    if (rows.length === 0) {
      res.status(404).json({ message: 'Vehicle not found.' });
      return;
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    next(err);
  }
});


router.post('/vehicles', async (req: Request, res: Response, next: NextFunction) => {
  const { vehicle_type, plate_number, route_name }: VehicleBody = req.body || {};

  if (!vehicle_type || !plate_number || !route_name) {
    res.status(400).json({ message: 'Vehicle type, plate number, and route name are required.' });
    return;
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      'INSERT INTO vehicles (vehicle_type, plate_number, route_name) VALUES (?, ?, ?)',
      [vehicle_type.trim(), plate_number.trim(), route_name.trim()]
    );
    res.status(201).json({ vehicle_id: result.insertId, message: 'Vehicle created.' });
  } catch (err) {
    next(err);
  }
});


router.put('/vehicles/:id', async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (isNaN(id) || id <= 0) {
    res.status(400).json({ message: 'Invalid vehicle ID.' });
    return;
  }
  if (deleted.vehicles.includes(id)) {
    res.status(404).json({ message: 'Vehicle not found.' });
    return;
  }

  const { vehicle_type, plate_number, route_name }: VehicleBody = req.body || {};

  if (!vehicle_type || !plate_number || !route_name) {
    res.status(400).json({ message: 'Vehicle type, plate number, and route name are required.' });
    return;
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      'UPDATE vehicles SET vehicle_type = ?, plate_number = ?, route_name = ? WHERE vehicle_id = ?',
      [vehicle_type.trim(), plate_number.trim(), route_name.trim(), id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Vehicle not found.' });
      return;
    }
    res.status(200).json({ message: 'Vehicle updated.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/vehicles/:id', async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (isNaN(id) || id <= 0) {
    res.status(400).json({ message: 'Invalid vehicle ID.' });
    return;
  }
  if (deleted.vehicles.includes(id)) {
    res.status(404).json({ message: 'Vehicle not found.' });
    return;
  }

  try {
    const [rows] = await db.query<Vehicle[]>('SELECT vehicle_id FROM vehicles WHERE vehicle_id = ?', [id]);
    if (rows.length === 0) {
      res.status(404).json({ message: 'Vehicle not found.' });
      return;
    }
    deleted.vehicles.push(id);
    fs.writeFileSync('deleted.json', JSON.stringify(deleted, null, 2));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});



router.get('/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const type = req.query.type;
    const status = req.query.status;
    const search = String(req.query.search || '').trim();

   
    let sql = 'SELECT * FROM items WHERE 1=1';
    const params: string[] = [];

    if (type === 'lost' || type === 'found') {
      sql += ' AND report_type = ?';
      params.push(type);
    }

    if (status === 'open' || status === 'claimed') {
      sql += ' AND item_status = ?';
      params.push(status);
    }

    if (search !== '') {
      sql += ' AND (item_name LIKE ? OR description LIKE ? OR category LIKE ?)';
      params.push('%' + search + '%', '%' + search + '%', '%' + search + '%');
    }

    sql += ' ORDER BY item_id DESC';

    const [rows] = await db.query<Item[]>(sql, params);
    const active = rows.filter((item) => !deleted.items.includes(item.item_id));
    res.status(200).json(active);
  } catch (err) {
    next(err);
  }
});


router.get('/items/:id', async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (isNaN(id) || id <= 0) {
    res.status(400).json({ message: 'Invalid item ID.' });
    return;
  }
  if (deleted.items.includes(id)) {
    res.status(404).json({ message: 'Item not found.' });
    return;
  }

  try {
    const [rows] = await db.query<Item[]>('SELECT * FROM items WHERE item_id = ?', [id]);
    if (rows.length === 0) {
      res.status(404).json({ message: 'Item not found.' });
      return;
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    next(err);
  }
});


router.post('/items', async (req: Request, res: Response, next: NextFunction) => {
  const {
    vehicle_id,
    report_type,
    item_name,
    category,
    description,
    image_url,
    reporter_name,
    reporter_contact,
    item_status,
    date_reported,
  }: ItemBody = req.body || {};

  const vehicleId = Number(vehicle_id);
  const status = item_status || 'open';

  if (isNaN(vehicleId) || vehicleId <= 0 || deleted.vehicles.includes(vehicleId)) {
    res.status(400).json({ message: 'Please select a valid vehicle.' });
    return;
  }
  if (report_type !== 'lost' && report_type !== 'found') {
    res.status(400).json({ message: 'Report type must be lost or found.' });
    return;
  }
  if (!item_name || !category || !description || !reporter_name || !reporter_contact || !date_reported) {
    res.status(400).json({ message: 'Please fill in all required fields.' });
    return;
  }
  if (reporter_contact.trim().length < 7) {
    res.status(400).json({ message: 'Reporter contact must be at least 7 characters.' });
    return;
  }
  if (status !== 'open' && status !== 'claimed') {
    res.status(400).json({ message: 'Item status must be open or claimed.' });
    return;
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO items
        (vehicle_id, report_type, item_name, category, description, image_url, reporter_name, reporter_contact, item_status, date_reported)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        vehicleId,
        report_type,
        item_name.trim(),
        category.trim(),
        description.trim(),
        image_url || null,
        reporter_name.trim(),
        reporter_contact.trim(),
        status,
        date_reported.slice(0, 10),
      ]
    );
    res.status(201).json({ item_id: result.insertId, message: 'Item created.' });
  } catch (err) {
    next(err);
  }
});


router.put('/items/:id', async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (isNaN(id) || id <= 0) {
    res.status(400).json({ message: 'Invalid item ID.' });
    return;
  }
  if (deleted.items.includes(id)) {
    res.status(404).json({ message: 'Item not found.' });
    return;
  }

  const {
    vehicle_id,
    report_type,
    item_name,
    category,
    description,
    image_url,
    reporter_name,
    reporter_contact,
    item_status,
    date_reported,
  }: ItemBody = req.body || {};

  const vehicleId = Number(vehicle_id);
  const status = item_status || 'open';

  if (isNaN(vehicleId) || vehicleId <= 0 || deleted.vehicles.includes(vehicleId)) {
    res.status(400).json({ message: 'Please select a valid vehicle.' });
    return;
  }
  if (report_type !== 'lost' && report_type !== 'found') {
    res.status(400).json({ message: 'Report type must be lost or found.' });
    return;
  }
  if (!item_name || !category || !description || !reporter_name || !reporter_contact || !date_reported) {
    res.status(400).json({ message: 'Please fill in all required fields.' });
    return;
  }
  if (reporter_contact.trim().length < 7) {
    res.status(400).json({ message: 'Reporter contact must be at least 7 characters.' });
    return;
  }
  if (status !== 'open' && status !== 'claimed') {
    res.status(400).json({ message: 'Item status must be open or claimed.' });
    return;
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      `UPDATE items
       SET vehicle_id = ?, report_type = ?, item_name = ?, category = ?, description = ?, image_url = ?, reporter_name = ?, reporter_contact = ?, item_status = ?, date_reported = ?
       WHERE item_id = ?`,
      [
        vehicleId,
        report_type,
        item_name.trim(),
        category.trim(),
        description.trim(),
        image_url || null,
        reporter_name.trim(),
        reporter_contact.trim(),
        status,
        date_reported.slice(0, 10),
        id,
      ]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Item not found.' });
      return;
    }
    res.status(200).json({ message: 'Item updated.' });
  } catch (err) {
    next(err);
  }
});


router.delete('/items/:id', async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (isNaN(id) || id <= 0) {
    res.status(400).json({ message: 'Invalid item ID.' });
    return;
  }
  if (deleted.items.includes(id)) {
    res.status(404).json({ message: 'Item not found.' });
    return;
  }

  try {
    const [rows] = await db.query<Item[]>('SELECT item_id FROM items WHERE item_id = ?', [id]);
    if (rows.length === 0) {
      res.status(404).json({ message: 'Item not found.' });
      return;
    }
    deleted.items.push(id);
    fs.writeFileSync('deleted.json', JSON.stringify(deleted, null, 2));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});


router.get('/claims', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.query<Claim[]>('SELECT * FROM claims ORDER BY claim_id DESC');
    const active = rows.filter(
      (c) => !deleted.claims.includes(c.claim_id) && !deleted.items.includes(c.item_id)
    );
    res.status(200).json(active);
  } catch (err) {
    next(err);
  }
});


router.get('/claims/:id', async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (isNaN(id) || id <= 0) {
    res.status(400).json({ message: 'Invalid claim ID.' });
    return;
  }
  if (deleted.claims.includes(id)) {
    res.status(404).json({ message: 'Claim not found.' });
    return;
  }

  try {
    const [rows] = await db.query<Claim[]>('SELECT * FROM claims WHERE claim_id = ?', [id]);
    if (rows.length === 0 || deleted.items.includes(rows[0].item_id)) {
      res.status(404).json({ message: 'Claim not found.' });
      return;
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    next(err);
  }
});


router.post('/claims', async (req: Request, res: Response, next: NextFunction) => {
  const { item_id, claimant_name, claimant_contact, proof_description, claim_status }: ClaimBody =
    req.body || {};

  const itemId = Number(item_id);
  const status = claim_status || 'pending';

  if (isNaN(itemId) || itemId <= 0 || deleted.items.includes(itemId)) {
    res.status(400).json({ message: 'Valid item ID is required.' });
    return;
  }
  if (!claimant_name || !claimant_contact || !proof_description) {
    res.status(400).json({ message: 'Name, contact, and proof of ownership are required.' });
    return;
  }
  if (claimant_contact.trim().length < 7) {
    res.status(400).json({ message: 'Contact must be at least 7 characters.' });
    return;
  }
  if (status !== 'pending' && status !== 'approved' && status !== 'rejected') {
    res.status(400).json({ message: 'Claim status must be pending, approved, or rejected.' });
    return;
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO claims
        (item_id, claimant_name, claimant_contact, proof_description, claim_status, date_claimed)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [itemId, claimant_name.trim(), claimant_contact.trim(), proof_description.trim(), status]
    );
    res.status(201).json({ claim_id: result.insertId, message: 'Claim created.' });
  } catch (err) {
    next(err);
  }
});


router.put('/claims/:id', async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (isNaN(id) || id <= 0) {
    res.status(400).json({ message: 'Invalid claim ID.' });
    return;
  }
  if (deleted.claims.includes(id)) {
    res.status(404).json({ message: 'Claim not found.' });
    return;
  }

  const { item_id, claimant_name, claimant_contact, proof_description, claim_status }: ClaimBody =
    req.body || {};

  const itemId = Number(item_id);
  const status = claim_status || 'pending';

  if (isNaN(itemId) || itemId <= 0 || deleted.items.includes(itemId)) {
    res.status(400).json({ message: 'Valid item ID is required.' });
    return;
  }
  if (!claimant_name || !claimant_contact || !proof_description) {
    res.status(400).json({ message: 'Name, contact, and proof of ownership are required.' });
    return;
  }
  if (claimant_contact.trim().length < 7) {
    res.status(400).json({ message: 'Contact must be at least 7 characters.' });
    return;
  }
  if (status !== 'pending' && status !== 'approved' && status !== 'rejected') {
    res.status(400).json({ message: 'Claim status must be pending, approved, or rejected.' });
    return;
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      `UPDATE claims
       SET item_id = ?, claimant_name = ?, claimant_contact = ?, proof_description = ?, claim_status = ?
       WHERE claim_id = ?`,
      [itemId, claimant_name.trim(), claimant_contact.trim(), proof_description.trim(), status, id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Claim not found.' });
      return;
    }

    // Automatically mark the item as claimed when approved
    if (status === 'approved') {
      await db.query("UPDATE items SET item_status = 'claimed' WHERE item_id = ?", [itemId]);
    }

    res.status(200).json({ message: 'Claim updated.' });
  } catch (err) {
    next(err);
  }
});


router.delete('/claims/:id', async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (isNaN(id) || id <= 0) {
    res.status(400).json({ message: 'Invalid claim ID.' });
    return;
  }
  if (deleted.claims.includes(id)) {
    res.status(404).json({ message: 'Claim not found.' });
    return;
  }

  try {
    const [rows] = await db.query<Claim[]>('SELECT claim_id, item_id FROM claims WHERE claim_id = ?', [id]);
    if (rows.length === 0 || deleted.items.includes(rows[0].item_id)) {
      res.status(404).json({ message: 'Claim not found.' });
      return;
    }
    deleted.claims.push(id);
    fs.writeFileSync('deleted.json', JSON.stringify(deleted, null, 2));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;