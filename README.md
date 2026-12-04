# User Profile Card Generator

A responsive, interactive dashboard for creating and managing user profile cards.

## Features
- Dashboard with profile count and profile gallery
- Form to enter name, bio, and image URL
- Live profile preview while typing
- Sends profile data to the Flask backend using a POST request
- Saves profiles in `profiles.json`
- Delete profile cards
- Search profiles by name or bio
- Responsive layout for mobile and desktop

## Run locally
1. Install Python 3.9 or newer.
2. Open a terminal in this folder.
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the application:
   ```bash
   python app.py
   ```
5. Open http://127.0.0.1:5000

Profiles are stored in `profiles.json` in the project folder.


## Folder structure

- `app.py` — Flask backend and API routes
- `templates/index.html` — interactive dashboard interface
- `static/style.css` — responsive creative styling
- `static/app.js` — live preview, POST request, search and delete interactions
- `requirements.txt` — Python dependency
