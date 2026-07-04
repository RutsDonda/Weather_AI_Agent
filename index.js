import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";
import readlineSync from "readline-sync";

// Load API key from .env file
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
    console.error("❌ GEMINI_API_KEY not found in .env file");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

async function getWeatherDetails(city = "") {
    if (!city.trim()) {
        return "Please provide a city name.";
    }

    try {
        // Get latitude & longitude
        const geoRes = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
                city
            )}&count=1&language=en&format=json`
        );

        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            return `City "${city}" not found.`;
        }

        const { latitude, longitude, name, country } =
            geoData.results[0];

        // Get weather
        const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&temperature_unit=celsius&timezone=auto`
        );

        const weatherData = await weatherRes.json();

        if (!weatherData.current) {
            return `Could not fetch weather for ${city}.`;
        }

        const {
            temperature_2m,
            relative_humidity_2m,
            wind_speed_10m,
            weather_code,
        } = weatherData.current;

        const weatherDescription =
            getWeatherDescription(weather_code);

        return `${name}, ${country}: ${temperature_2m}°C, ${weatherDescription}, Humidity: ${relative_humidity_2m}%, Wind: ${wind_speed_10m} km/h`;
    } catch (error) {
        return `Error fetching weather: ${error.message}`;
    }
}

function getWeatherDescription(code) {
    const weatherCodes = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Foggy",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Slight snow",
        73: "Moderate snow",
        75: "Heavy snow",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Violent rain showers",
        85: "Slight snow showers",
        86: "Heavy snow showers",
        95: "Thunderstorm",
        96: "Thunderstorm with slight hail",
        99: "Thunderstorm with heavy hail",
    };

    return weatherCodes[code] || "Unknown weather";
}

const tools = {
    getWeatherDetails,
};

const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
});

const SYSTEM_PROMPT = `
You are an AI Agent.

Available tool:
getWeatherDetails(city)

Rules:
1. If weather data is needed, return:
{
  "type":"action",
  "function":"getWeatherDetails",
  "input":"city"
}

2. After receiving observation, return:
{
  "type":"output",
  "output":"final answer"
}

Return ONLY valid JSON.
`;

function cleanJson(text) {
    return text
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "");
}

async function askGemini(messages) {
    const prompt = messages
        .map((m) => `${m.role}: ${m.content}`)
        .join("\n");

    const result = await model.generateContent(prompt);
    return result.response.text();
}

function parseResponse(text) {
    try {
        return JSON.parse(cleanJson(text));
    } catch {
        return null;
    }
}

async function main() {
    while (true) {
        const userInput = readlineSync
            .question("\nYou: ")
            .trim();

        if (!userInput) continue;
        if (userInput.toLowerCase() === "exit") break;

        const messages = [
            {
                role: "system",
                content: SYSTEM_PROMPT,
            },
            {
                role: "user",
                content: userInput,
            },
        ];

        let steps = 0;

        while (steps < 3) {
            const response = await askGemini(messages);

            console.log("\nGemini:");
            console.log(response);

            const call = parseResponse(response);

            if (!call || typeof call !== "object") {
                console.log("❌ Invalid JSON from Gemini");
                break;
            }

            if (call.type === "output") {
                console.log("\n🤖:", call.output);
                break;
            }

            if (call.type === "action") {
                const func = tools[call.function];

                if (!func) {
                    console.log("❌ Tool not found");
                    break;
                }

                const observation = await func(call.input);

                console.log("\n🔧 Tool Output:", observation);

                messages.push({
                    role: "assistant",
                    content: JSON.stringify(call),
                });

                messages.push({
                    role: "user",
                    content: JSON.stringify({
                        type: "observation",
                        observation,
                    }),
                });

                steps++;
            }
        }

        if (steps >= 3) {
            console.log(
                "⚠️ Maximum steps reached. Please try again."
            );
        }
    }
}

main();
