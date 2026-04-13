from flask import Flask, jsonify, request
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

API_KEY = "17ac4aa4289ac27baac5d28be7fd84c1"

@app.route("/weather")
def get_weather():
    city = request.args.get("city")
    if not city:
        return jsonify({"error": "No city provided"}), 400

    url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}&units=imperial"
    response = requests.get(url)
    data = response.json()

    if data["cod"] != 200:
        return jsonify({"error": "City not found"}), 404

    return jsonify({
        "city": data["name"],
        "country": data["sys"]["country"],
        "temp": data["main"]["temp"],
        "feels_like": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "description": data["weather"][0]["description"],
        "icon": data["weather"][0]["icon"]
    })

@app.route("/forecast")
def get_forecast():
    city = request.args.get("city")
    if not city:
        return jsonify({"error": "No city provided"}), 400

    url = f"https://api.openweathermap.org/data/2.5/forecast?q={city}&appid={API_KEY}&units=imperial"
    response = requests.get(url)
    data = response.json()

    if data["cod"] != "200":
        return jsonify({"error": "City not found"}), 404

    # The API returns readings every 3 hours, so we grab one reading per day at noon
    daily = {}
    for entry in data["list"]:
        date = entry["dt_txt"].split(" ")[0]        # "2024-01-15"
        time = entry["dt_txt"].split(" ")[1]        # "12:00:00"
        if time == "12:00:00" and date not in daily:
            daily[date] = {
                "date": date,
                "temp": entry["main"]["temp"],
                "feels_like": entry["main"]["feels_like"],
                "humidity": entry["main"]["humidity"],
                "description": entry["weather"][0]["description"],
                "icon": entry["weather"][0]["icon"]
            }

    return jsonify(list(daily.values()))

if __name__ == "__main__":
    app.run(debug=True)