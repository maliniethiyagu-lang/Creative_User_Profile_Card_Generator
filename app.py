from flask import Flask, render_template, request, jsonify
import json, os
from datetime import datetime

app = Flask(__name__)
DATA_FILE = "profiles.json"

def load_profiles():
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return []

def save_profiles(profiles):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(profiles, f, indent=2, ensure_ascii=False)

@app.get("/")
def dashboard():
    return render_template("index.html", profiles=load_profiles())

@app.post("/api/profiles")
def create_profile():
    data = request.get_json(silent=True) or request.form
    name = str(data.get("name", "")).strip()
    bio = str(data.get("bio", "")).strip()
    image_url = str(data.get("image_url", "")).strip()

    if not name or not bio:
        return jsonify({"success": False, "message": "Name and bio are required."}), 400

    profile = {
        "id": int(datetime.now().timestamp() * 1000),
        "name": name,
        "bio": bio,
        "image_url": image_url or "https://images.unsplash.com/photo-1535713875002-d1d0cf3774e9?auto=format&fit=crop&w=400&q=80",
        "created_at": datetime.now().strftime("%d %b %Y, %I:%M %p")
    }
    profiles = load_profiles()
    profiles.insert(0, profile)
    save_profiles(profiles)
    return jsonify({"success": True, "profile": profile, "count": len(profiles)}), 201

@app.get("/api/profiles")
def get_profiles():
    profiles = load_profiles()
    return jsonify({"success": True, "profiles": profiles, "count": len(profiles)})

@app.delete("/api/profiles/<int:profile_id>")
def delete_profile(profile_id):
    profiles = load_profiles()
    updated = [p for p in profiles if p["id"] != profile_id]
    if len(updated) == len(profiles):
        return jsonify({"success": False, "message": "Profile not found."}), 404
    save_profiles(updated)
    return jsonify({"success": True, "count": len(updated)})

if __name__ == "__main__":
    app.run(debug=True)
