# Coffee Rating Application

A full-stack voting application built with **Python Flask, SQLite, HTML, CSS and JavaScript**. Users can vote for coffee items, see live vote totals, and view a leaderboard sorted by votes.

## Features

- Six seeded coffee choices.
- `GET /items` returns all items sorted by vote count (highest first).
- `POST /items/<id>/vote` adds exactly one vote using an atomic SQL update.
- Unknown item IDs return HTTP `404`.
- The browser refreshes the list using the server response after a vote.
- The leading coffee is highlighted.
- Votes persist in the SQLite database across local server restarts.

## Project structure

```text
coffee-rating-app/
├── app.py
├── coffees.db          # created automatically on first run
├── requirements.txt
├── Procfile
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── app.js
    └── style.css
```

## Setup and run locally

1. Install Python 3.10 or newer.
2. Open this folder in VS Code.
3. Create and activate a virtual environment:

   **Windows**
   ```bash
   py -m venv .venv
   .venv\\Scripts\\activate
   ```

   **macOS/Linux**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
5. Start the server:
   ```bash
   python app.py
   ```
6. Open **http://127.0.0.1:5000** in your browser.

The database and the six initial coffee records are created automatically on the first run.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Displays the voting application |
| GET | `/items` | Lists coffees, sorted by votes descending |
| POST | `/items/<id>/vote` | Adds one vote to a coffee |
| GET | `/health` | Simple health check |

Example:
```bash
curl http://127.0.0.1:5000/items
curl -X POST http://127.0.0.1:5000/items/1/vote
curl -i -X POST http://127.0.0.1:5000/items/999/vote
```

The last request should return `404 Not Found`.

## Test the requirements

1. Open the page and note a coffee's vote count.
2. Click **Vote +** several times. The count should increase by one for every successful click.
3. Refresh the browser. The vote count should remain.
4. Stop the server with `Ctrl+C`, start it again using `python app.py`, and refresh. Votes should remain in the local SQLite database.
5. Visit `/items` and verify the list is sorted from highest votes to lowest.
6. Send a vote request for ID `999`; it should return status `404`.

## Deploying

This app can be deployed as a Python web service on Render or another host that supports Flask.

- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app`

**Important for hosted persistence:** many free hosting filesystems are temporary. To keep votes through hosted restarts/redeploys, attach a persistent disk and set the environment variable `DB_PATH` to a file on that disk (for example `/var/data/coffees.db`). Without a persistent disk, the local SQLite file is persistent across local restarts, but hosted data may be reset by the platform.

## Screenshot

After running the app, take a screenshot of the home page and save it as `screenshots/home.png`. Then add it below so the repository includes the required project screenshot:

```markdown
![Coffee Rating Application](screenshots/home.png)
```

## Author

Internship Task 3 – Coffee Rating Application

## Application Screenshot

![Coffee Rating Application](screenshots/home.png)

## 🌐 Live Demo

**Live Website:** https://coffee-rating-app-w7e5.onrender.com

Click here to try the application: [Coffee Rating Application](https://coffee-rating-app-w7e5.onrender.com)
