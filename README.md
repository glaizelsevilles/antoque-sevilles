# Local Transportation Lost & Found Portal

## Description

A web app for reporting, browsing, and claiming lost and found items from buses and vans for ITPE 130.

## Features

* Report, view, edit, and delete lost and found items
* Search items and filter by category/status
* Manage vehicles (add, view, edit, delete) with pagination
* Submit, approve, reject, and delete claims
* Claims list with pagination
* Dashboard with item counts
* Deleted records are hidden via backend file persistence (`server/deleted.json`) without modifying the database schema

## Tech Stack

* **Frontend:** React, TypeScript, Vite, React Router, Axios
* **Backend:** Express, TypeScript, mysql2
* **Database:** MySQL (phpMyAdmin / XAMPP)

## Database Setup

1. Start MySQL / XAMPP.
2. Open phpMyAdmin.
3. Import your SQL schema for the `vehicles`, `items`, and `claims` tables.

## .env.example

`server/.env`

```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=lostandfound_db
DB_PORT=3306

```

`client/.env`

```
VITE_API_URL=http://localhost:3000/api

```

## Setup Steps

1. Copy the values above into `server/.env` and `client/.env`.
2. Run the server:
cd server
npm install
npm run dev
3. Open a second terminal and run the client:
cd client
npm install
npm run dev
4. Open http://localhost:5173

## Documentation

API documentation, ERD, and Postman collection are in the `docs` folder.

## Member Roles

| Name | Role |
| --- | --- |
| Melisa Antoque | Frontend |
| Glaizel Anne Sevilles | Backend & Database |