🌤️ WeatherFlowWeatherFlow is a modern, fully responsive weather dashboard built with React and Tailwind CSS. It features a sleek glassmorphism UI that adapts seamlessly from mobile phones to large desktop screens, providing real-time weather data, interactive charts, and detailed forecasts.(Add your screenshot here: Create a folder named assets, put your image there, and update the path above)✨ Features🌍 Global Search & Geolocation: Instantly find weather for any city or use your current location with one click.🎨 Adaptive Glassmorphism UI: A beautiful, semi-transparent interface that changes color themes based on the weather conditions (Sunny, Rainy, Cloudy, etc.).📊 Interactive Data Visualization:24-Hour Trend Chart: Custom-built SVG area chart showing temperature curves and rain probability.5-Day Forecast: Clear, concise outlook for the week ahead.📱 Fully Responsive:Mobile: Clean vertical stack with sticky header controls.Desktop: Expands into a full dashboard layout with sidebars and grids.⚙️ Smart Controls: Toggle between Celsius/Fahrenheit instantly without reloading.📈 Detailed Metrics: UV Index, Humidity, Wind Speed, Visibility, Pressure, and "Feels Like" temperature.🛠️ Tech StackFramework: React (Vite)Styling: Tailwind CSSIcons: Lucide ReactData Provider: Open-Meteo API (No API key required)🚀 Getting StartedPrerequisitesEnsure you have Node.js installed on your machine.InstallationClone the repositorygit clone [https://github.com/yourusernameroddick0501/weather-flow.git](https://github.com/roddick0501/weather-flow.git)
cd weather-flow
Install dependenciesnpm install
Run the development servernpm run dev
Open your browser and navigate to http://localhost:5173.📂 Project Structureweather-flow/
├── src/
│   ├── components/       # (Optional) For future component breakdown
│   ├── App.jsx           # Main application logic and layout
│   ├── index.css         # Global styles & Tailwind imports
│   └── main.jsx          # React entry point
├── public/               # Static assets (favicon, logo)
└── tailwind.config.js    # Tailwind configuration
🤝 ContributingContributions are welcome! Feel free to open an issue or submit a pull request if you have ideas for new features (like a radar map or dark mode toggle).📄 LicenseThis project is open source and available under the MIT License.