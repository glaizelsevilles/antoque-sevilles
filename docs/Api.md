# API Documentation — Local Transportation Lost & Found Portal

Base URL: `http://localhost:3000/api`

All JSON endpoints return `Content-Type: application/json`. Invalid request payloads or query values return `400` with a JSON error message.

---

## Items

### List Items

* **Method & Path:** `GET /api/items`
* **Sample Response (`200`):**

```json
{
  "items": [
    {
      "id": 1,
      "title": "Black Backpack",
      "category": "bag",
      "status": "lost",
      "vehicle_id": 2,
      "location": "Bus #12 - Terminal",
      "description": "Zippered backpack with notebook",
      "reporter_name": "Juan Dela Cruz",
      "contact_info": "09170000000"
    }
  ]
}

```

### Get Item by ID

* **Method & Path:** `GET /api/items/:id`
* **Sample Response (`200`):**

```json
{
  "id": 1,
  "title": "Black Backpack",
  "category": "bag",
  "status": "lost",
  "vehicle_id": 2,
  "location": "Bus #12 - Terminal",
  "description": "Zippered backpack with notebook",
  "reporter_name": "Juan Dela Cruz",
  "contact_info": "09170000000"
}

```

* **Error Responses:** `400` (invalid ID), `404` (item not found or hidden)

### Create Item

* **Method & Path:** `POST /api/items`
* **Request Body:**

```json
{
  "title": "Umbrella",
  "category": "accessories",
  "status": "found",
  "vehicle_id": 1,
  "location": "Van - Market Stop",
  "description": "Foldable blue umbrella",
  "reporter_name": "Maria Santos",
  "contact_info": "09180000000"
}

```

* **Sample Response (`201`):**

```json
{
  "id": 2,
  "title": "Umbrella",
  "status": "found"
}

```

* **Error Responses:** `400` (validation failed), `404` (referenced vehicle not found)

### Update Item

* **Method & Path:** `PUT /api/items/:id`
* **Request Body:**

```json
{
  "title": "Umbrella (Updated)",
  "status": "claimed",
  "location": "Terminal Office"
}

```

* **Sample Response (`200`):**

```json
{
  "id": 2,
  "title": "Umbrella (Updated)",
  "status": "claimed"
}

```

* **Error Responses:** `400` (validation failed), `404` (item not found)

### Delete / Hide Item

* **Method & Path:** `DELETE /api/items/:id`
* **Sample Response (`200` or `204`):** Hidden from active listings via backend persistence (`server/deleted.json`) without altering the database schema.
* **Error Responses:** `400` (invalid ID), `404` (item not found)

---

## Claims

### List Claims

* **Method & Path:** `GET /api/claims`
* **Sample Response (`200`):**

```json
{
  "claims": [
    {
      "id": 1,
      "item_id": 1,
      "claimant_name": "Pedro Reyes",
      "contact_info": "09190000000",
      "proof": "Keychain attached to zipper",
      "status": "pending"
    }
  ]
}

```

### Submit Claim

* **Method & Path:** `POST /api/claims`
* **Request Body:**

```json
{
  "item_id": 1,
  "claimant_name": "Pedro Reyes",
  "contact_info": "09190000000",
  "proof": "Keychain attached to zipper"
}

```

* **Sample Response (`201`):**

```json
{
  "id": 1,
  "item_id": 1,
  "status": "pending"
}

```

* **Error Responses:** `400` (missing/invalid fields), `404` (item not found)

### Update Claim Status (Approve / Reject)

* **Method & Path:** `PATCH /api/claims/:id`
* **Request Body:**

```json
{
  "status": "approved"
}

```

* **Sample Response (`200`):**

```json
{
  "id": 1,
  "status": "approved"
}

```

* **Error Responses:** `400` (invalid status), `404` (claim not found)

### Delete Claim

* **Method & Path:** `DELETE /api/claims/:id`
* **Sample Response (`200` or `204`)**
* **Error Responses:** `400` (invalid ID), `404` (claim not found)

---

## Vehicles

### List Vehicles

* **Method & Path:** `GET /api/vehicles`
* **Sample Response (`200`):**

```json
{
  "vehicles": [
    {
      "id": 1,
      "vehicle_type": "Bus",
      "plate_number": "ABC-1234",
      "route_name": "Main Terminal - Downtown"
    }
  ]
}

```

### Add Vehicle

* **Method & Path:** `POST /api/vehicles`
* **Request Body:**

```json
{
  "vehicle_type": "Van",
  "plate_number": "XYZ-5678",
  "route_name": "Market - Highway Express"
}

```

* **Sample Response (`201`):**

```json
{
  "id": 2,
  "vehicle_type": "Van",
  "plate_number": "XYZ-5678",
  "route_name": "Market - Highway Express"
}

```

* **Error Responses:** `400` (validation failed)

### Update Vehicle

* **Method & Path:** `PUT /api/vehicles/:id`
* **Request Body:**

```json
{
  "vehicle_type": "Van",
  "plate_number": "XYZ-5678",
  "route_name": "Market - Terminal Loop"
}

```

* **Sample Response (`200`)**
* **Error Responses:** `400` (validation failed), `404` (vehicle not found)

### Delete Vehicle

* **Method & Path:** `DELETE /api/vehicles/:id`
* **Sample Response (`200` or `204`)**
* **Error Responses:** `400` (invalid ID), `404` (vehicle not found)

---

## Common Status Codes

* `200` — OK
* `201` — Created
* `204` — No Content
* `400` — Bad Request / Validation Error
* `404` — Not Found
* `500` — Internal Server Error