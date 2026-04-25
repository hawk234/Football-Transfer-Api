# Football Transfer API

* A simple REST API for managing football players in the transfer market.

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/players | Get all players |
| GET | /api/players/:id | Get player by ID |
| POST | /api/players | Add new player |
| PUT | /api/players/:id | Update player |
| DELETE | /api/players/:id | Delete player |

## Run

> node server.js

* Server: http://127.0.0.1:3000

## Example

> curl -X POST http://127.0.0.1:3000/api/players -H "Content-Type: application/json" -d '{"name":"Mbappe","current_club":"PSG","market_value":"180M","position":"Forward"}'
