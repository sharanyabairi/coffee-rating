# Coffee Rating Application

A small full-stack voting app that shows a list of coffee drinks and stores vote counts in SQLite.

## Features

- Coffee list UI with vote buttons
- Express backend with API endpoints
- SQLite persistence for vote counts
- Responsive layout inspired by the provided mockup

## Run

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the server:

   ```bash
   npm start
   ```

3. Open http://localhost:3000

## API

- `GET /api/coffees` returns all coffees
- `POST /api/coffees/:id/vote` increments one coffee vote and returns the updated row
