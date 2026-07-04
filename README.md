# 🌦️ Weather AI Agent

An intelligent AI Agent built using **Google Gemini 2.5 Flash** and **Node.js** that can understand user queries, decide when to use external tools, fetch real-time weather information, and provide natural language responses.

## 🚀 Features

- 🤖 Powered by Google Gemini 2.5 Flash
- 🌍 Real-time weather information
- 🛠️ Tool-calling AI agent architecture
- 📍 Automatic city coordinate detection
- 🌡️ Current temperature information
- 💧 Humidity details
- 💨 Wind speed information
- ☁️ Weather condition descriptions
- 🔐 Secure API key management using `.env`
- 💬 Interactive command-line interface

---

## 🏗️ Tech Stack

- **Node.js**
- **JavaScript (ES Modules)**
- **Google Gemini API**
- **Open-Meteo API**
- **Open-Meteo Geocoding API**
- **dotenv**
- **readline-sync**

---

## 📂 Project Structure

```bash
Weather_AI_Agent/
│
├── index.js
├── package.json
├── package-lock.json
├── .env
├── .gitignore
└── README.md
```

---

## ⚙️ Installation

### Clone the repository

```bash
git clone https://github.com/RutsDonda/Weather_AI_Agent.git
cd Weather_AI_Agent
```

### Install dependencies

```bash
npm install
```

### Install dotenv

```bash
npm install dotenv
```

---

## 🔑 Environment Variables

Create a `.env` file in the root directory:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

> ⚠️ Never upload your `.env` file to GitHub.

---

## ▶️ Run the Project

```bash
node index.js
```

---

## 💡 Example Usage

```text
You: What's the weather in London?

Gemini:
{
    "type":"action",
    "function":"getWeatherDetails",
    "input":"London"
}

Tool Output:
London, United Kingdom: 21°C, Partly cloudy,
Humidity: 62%, Wind: 14 km/h

🤖: The current weather in London is 21°C with partly cloudy conditions.
```

---

## 🛠️ How It Works

1. User enters a question.
2. Gemini analyzes the query.
3. If weather information is required, Gemini generates a tool call.
4. The agent executes the weather API tool.
5. The tool returns weather data.
6. Gemini generates the final response.

---

## 🔒 Security

- API keys are stored securely using `.env` files.
- `.env` files are excluded from Git tracking using `.gitignore`.
- No secret credentials are stored in the source code.

---

## 📈 Future Improvements

- Multiple tool support
- News API integration
- Currency conversion tool
- Calculator tool
- Web search tool
- Voice assistant integration
- Web-based frontend

