import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Wind, 
  Droplets, 
  Thermometer, 
  CloudRain, 
  CloudSun, 
  Sun, 
  Cloud, 
  CloudSnow, 
  CloudLightning, 
  CloudDrizzle,
  Navigation,
  Loader2,
  TrendingUp,
  Sunrise,
  Sunset,
  Eye,
  Gauge,
  Zap,
  CalendarDays
} from 'lucide-react';

// --- API Utilities ---
const GEO_API_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
};

// WMO Weather interpretation codes
const getWeatherType = (wmoCode) => {
  const codes = {
    0: { label: 'Clear Sky', icon: Sun, color: 'from-orange-400 to-yellow-300', text: 'text-orange-500' },
    1: { label: 'Mainly Clear', icon: CloudSun, color: 'from-blue-400 to-blue-200', text: 'text-blue-500' },
    2: { label: 'Partly Cloudy', icon: CloudSun, color: 'from-blue-400 to-gray-300', text: 'text-blue-500' },
    3: { label: 'Overcast', icon: Cloud, color: 'from-gray-400 to-gray-200', text: 'text-gray-500' },
    45: { label: 'Foggy', icon: Cloud, color: 'from-gray-400 to-slate-300', text: 'text-gray-500' },
    48: { label: 'Depositing Rime Fog', icon: Cloud, color: 'from-gray-400 to-slate-300', text: 'text-gray-500' },
    51: { label: 'Light Drizzle', icon: CloudDrizzle, color: 'from-blue-500 to-cyan-300', text: 'text-blue-600' },
    53: { label: 'Moderate Drizzle', icon: CloudDrizzle, color: 'from-blue-500 to-cyan-300', text: 'text-blue-600' },
    55: { label: 'Dense Drizzle', icon: CloudDrizzle, color: 'from-blue-500 to-cyan-300', text: 'text-blue-600' },
    61: { label: 'Slight Rain', icon: CloudRain, color: 'from-blue-600 to-blue-400', text: 'text-blue-700' },
    63: { label: 'Moderate Rain', icon: CloudRain, color: 'from-blue-700 to-blue-500', text: 'text-blue-700' },
    65: { label: 'Heavy Rain', icon: CloudRain, color: 'from-blue-800 to-blue-600', text: 'text-blue-800' },
    71: { label: 'Slight Snow', icon: CloudSnow, color: 'from-cyan-500 to-white', text: 'text-cyan-600' },
    73: { label: 'Moderate Snow', icon: CloudSnow, color: 'from-cyan-600 to-white', text: 'text-cyan-700' },
    75: { label: 'Heavy Snow', icon: CloudSnow, color: 'from-cyan-700 to-gray-100', text: 'text-cyan-800' },
    80: { label: 'Rain Showers', icon: CloudRain, color: 'from-blue-600 to-blue-400', text: 'text-blue-700' },
    81: { label: 'Moderate Rain Showers', icon: CloudRain, color: 'from-blue-700 to-blue-500', text: 'text-blue-700' },
    82: { label: 'Violent Rain Showers', icon: CloudRain, color: 'from-blue-800 to-blue-600', text: 'text-blue-800' },
    85: { label: 'Snow Showers', icon: CloudSnow, color: 'from-cyan-600 to-white', text: 'text-cyan-700' },
    86: { label: 'Heavy Snow Showers', icon: CloudSnow, color: 'from-cyan-700 to-gray-100', text: 'text-cyan-800' },
    95: { label: 'Thunderstorm', icon: CloudLightning, color: 'from-indigo-600 to-purple-500', text: 'text-indigo-800' },
    96: { label: 'Thunderstorm & Hail', icon: CloudLightning, color: 'from-indigo-700 to-purple-600', text: 'text-indigo-900' },
    99: { label: 'Thunderstorm & Heavy Hail', icon: CloudLightning, color: 'from-indigo-800 to-purple-700', text: 'text-indigo-900' },
  };
  return codes[wmoCode] || codes[0];
};

// --- Helper: Unit Conversion ---
const convertTemp = (celsius, isMetric) => {
  if (isMetric) return Math.round(celsius);
  return Math.round((celsius * 9/5) + 32);
};

const convertSpeed = (kmh, isMetric) => {
  if (isMetric) return `${Math.round(kmh)} km/h`;
  return `${Math.round(kmh * 0.621371)} mph`;
};

// --- Custom Chart Component ---
const WeatherChart = ({ data, isMetric }) => {
  if (!data || data.length === 0) return null;

  const width = 100;
  const height = 40; 
  const padding = 5;

  const chartData = data.map(d => ({
    ...d,
    displayTemp: convertTemp(d.temp, isMetric)
  }));

  const temps = chartData.map(d => d.displayTemp);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const tempRange = maxTemp - minTemp || 1;

  const getX = (index) => (index / (data.length - 1)) * (width - padding * 2) + padding;
  const getY = (temp) => height - padding - ((temp - minTemp) / tempRange) * (height - padding * 2);

  const points = chartData.map((d, i) => `${getX(i)},${getY(d.displayTemp)}`).join(' ');

  const fillPath = `
    ${getX(0)},${height} 
    ${points.split(' ').join(' ')} 
    ${getX(data.length - 1)},${height}
  `;

  return (
    <div className="w-full h-full flex flex-col select-none">
      <div className="flex-1 relative w-full min-h-0">
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.5" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>

          {data.map((d, i) => {
            const barHeight = (d.pop / 100) * (height / 2);
            return (
              <rect
                key={`rain-${i}`}
                x={getX(i) - 1}
                y={height - barHeight}
                width="2"
                height={barHeight}
                className="fill-blue-500 opacity-30"
                rx="1"
              />
            );
          })}

          <polygon points={fillPath} className="text-white fill-current opacity-20" />
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white drop-shadow-md" strokeLinecap="round" strokeLinejoin="round" />

          {chartData.map((d, i) => (
             i % 4 === 0 && (
              <g key={`point-${i}`}>
                <circle cx={getX(i)} cy={getY(d.displayTemp)} r="1.5" className="fill-white" />
                <text x={getX(i)} y={getY(d.displayTemp) - 4} textAnchor="middle" fontSize="3" className="fill-slate-700 font-bold">
                  {d.displayTemp}°
                </text>
              </g>
            )
          ))}
        </svg>
      </div>
      
      <div className="flex justify-between text-[10px] text-slate-600 font-medium px-1 mt-1">
        {data.map((d, i) => (
          i % 4 === 0 ? (
            <div key={`time-${i}`} className="w-8 text-center">{d.time}</div>
          ) : null
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const [city, setCity] = useState('New York');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [hourly, setHourly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMetric, setIsMetric] = useState(true);

  const fetchWeather = async (lat, lon, cityName) => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        `${WEATHER_API_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&hourly=temperature_2m,precipitation_probability,weather_code&timezone=auto`
      );
      
      if (!response.ok) throw new Error("Failed to fetch weather data");
      
      const data = await response.json();
      
      setWeather({
        temp: data.current.temperature_2m,
        feelsLike: data.current.apparent_temperature,
        humidity: data.current.relative_humidity_2m,
        windSpeed: data.current.wind_speed_10m,
        pressure: data.current.surface_pressure,
        visibility: data.current.visibility, 
        code: data.current.weather_code,
        uvIndex: data.daily.uv_index_max[0],
        sunrise: data.daily.sunrise[0],
        sunset: data.daily.sunset[0],
        city: cityName,
      });

      const dailyData = data.daily.time.slice(1, 6).map((time, index) => ({
        date: new Date(time).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
        maxTemp: data.daily.temperature_2m_max[index + 1],
        minTemp: data.daily.temperature_2m_min[index + 1],
        code: data.daily.weather_code[index + 1]
      }));
      setForecast(dailyData);

      const now = new Date();
      const hourlyStartIndex = data.hourly.time.findIndex(t => new Date(t) >= now) || 0;
      const next24Hours = data.hourly.time
        .slice(hourlyStartIndex, hourlyStartIndex + 24)
        .map((time, i) => ({
          time: new Date(time).toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }).replace(':00', ''),
          temp: data.hourly.temperature_2m[hourlyStartIndex + i],
          pop: data.hourly.precipitation_probability[hourlyStartIndex + i],
          code: data.hourly.weather_code[hourlyStartIndex + i]
        }));
        
      setHourly(next24Hours);

    } catch (err) {
      setError("Could not load weather data. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${GEO_API_URL}?name=${searchTerm}&count=1&language=en&format=json`);
      const data = await response.json();
      if (!data.results || data.results.length === 0) throw new Error("City not found");
      const { latitude, longitude, name, country } = data.results[0];
      setCity(`${name}, ${country}`);
      await fetchWeather(latitude, longitude, `${name}, ${country}`);
      setSearchTerm('');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleLocationClick = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          await fetchWeather(latitude, longitude, "My Location");
        },
        (err) => { setError("Location access denied."); setLoading(false); }
      );
    } else { setError("Geolocation not supported."); }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeather(latitude, longitude, "My Location");
        },
        (error) => { fetchWeather(51.5074, -0.1278, "London, United Kingdom"); }
      );
    } else { fetchWeather(51.5074, -0.1278, "London, United Kingdom"); }
  }, []);

  const weatherType = weather ? getWeatherType(weather.code) : getWeatherType(0);
  const WeatherIcon = weatherType.icon || Sun;

  const formatTime = (isoString) => {
    if (!isoString) return '--:--';
    return new Date(isoString).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const formatVisibility = (meters, isMetric) => {
    if (isMetric) return `${(meters / 1000).toFixed(1)} km`;
    return `${(meters * 0.000621371).toFixed(1)} mi`;
  };

  return (
    <div className={`min-h-screen h-auto bg-gradient-to-br ${weatherType.color} transition-colors duration-1000 flex flex-col items-center justify-start pt-6 md:pt-10 px-4 md:px-6 font-sans text-slate-800 w-full overflow-y-auto`}>
      
      <div className="w-full max-w-md md:max-w-5xl lg:max-w-6xl bg-white/80 backdrop-blur-2xl rounded-3xl md:rounded-[2rem] shadow-2xl border border-white/40 ring-1 ring-white/50 transition-all duration-500 my-2 flex flex-col">
        
        {/* Sticky Header with Custom SVG Logo */}
        <div className="sticky top-0 z-50 bg-white/30 backdrop-blur-md px-4 md:px-6 py-4 flex items-center justify-between border-b border-white/20 shrink-0 rounded-t-3xl md:rounded-t-[2rem]">
            <div className="flex items-center gap-2 text-blue-600">
                {/* Custom SVG Logo */}
                <div className="relative flex items-center justify-center w-12 h-12">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" className="w-full h-full">
                      <defs>
                        <linearGradient id="sunGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#FFB74D" stopOpacity="1" />
                          <stop offset="100%" stopColor="#FF7043" stopOpacity="1" />
                        </linearGradient>
                        <linearGradient id="waveGradient" x1="0%" y1="50%" x2="100%" y2="50%">
                          <stop offset="0%" stopColor="#4FC3F7" stopOpacity="1" />
                          <stop offset="100%" stopColor="#0288D1" stopOpacity="1" />
                        </linearGradient>
                      </defs>
                      <circle cx="250" cy="220" r="100" fill="url(#sunGradient)" />
                      <circle cx="250" cy="220" r="85" fill="none" stroke="white" strokeWidth="10" opacity="0.3" />
                      <path d="M 150 260 Q 250 200 350 260 Q 400 290 380 310 Q 250 250 150 300 Z" fill="url(#waveGradient)" />
                      <path d="M 130 290 Q 230 230 330 290 Q 380 320 360 340 Q 230 280 130 330 Z" fill="url(#waveGradient)" opacity="0.8" />
                    </svg>
                </div>
                <span className="font-bold text-lg tracking-tight text-slate-800">WeatherFlow</span>
            </div>
            <div className="flex items-center gap-2">
               <button 
                  onClick={() => setIsMetric(!isMetric)} 
                  className="px-3 py-1 rounded-full bg-white/60 hover:bg-white text-xs font-bold text-slate-700 transition-all border border-white/40 shadow-sm"
               >
                 {isMetric ? '°C' : '°F'}
               </button>
               <button 
                  onClick={handleLocationClick} 
                  className="p-2 bg-white/60 hover:bg-white hover:text-blue-600 rounded-full transition-all shadow-sm text-slate-700 border border-white/40"
               >
                  <Navigation size={18} />
               </button>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-b-3xl md:rounded-b-[2rem] overflow-hidden">
          
          {/* Left Panel */}
          <div className="lg:col-span-4 p-6 border-b lg:border-b-0 lg:border-r border-white/20 flex flex-col gap-4 lg:gap-6 bg-white/20">
             <div>
                {/* Search Bar */}
                <form onSubmit={handleSearch} className="relative group mb-6">
                  <input
                    type="text"
                    placeholder="Search city..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    className={`w-full bg-white/50 border-2 ${error ? 'border-red-300' : 'border-transparent'} focus:border-blue-400 focus:bg-white outline-none rounded-2xl py-3 pl-11 pr-12 placeholder-slate-500 transition-all duration-300 shadow-inner text-slate-800`}
                  />
                  <Search size={20} className={`absolute left-3.5 top-3.5 transition-colors duration-300 ${isSearchFocused ? 'text-blue-500' : 'text-slate-500'}`} />
                  <button type="submit" disabled={!searchTerm} className={`absolute right-2 top-2 p-1.5 rounded-xl bg-blue-500 text-white shadow-lg transition-all duration-300 ${searchTerm ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4 pointer-events-none'}`}>
                    <Search size={16} />
                  </button>
                </form>
                
                {error && <div className="mb-4 text-center text-sm text-red-500 font-medium animate-pulse">{error}</div>}

                {/* Main Info */}
                <div className="text-center lg:text-left">
                  <span className="text-xs font-bold text-slate-600 tracking-wider uppercase opacity-80">{getGreeting()}</span>
                  <h1 className="text-2xl md:text-3xl font-bold text-slate-900 truncate mb-4 md:mb-6">{loading ? "Loading..." : weather?.city}</h1>
                </div>

                {/* Big Icon & Temp */}
                {weather && !loading && (
                  <div className="flex flex-col items-center lg:items-start">
                    <div className="relative mb-4 group cursor-pointer">
                      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 md:w-32 md:h-32 bg-gradient-to-tr ${weatherType.color} rounded-full blur-[40px] opacity-60 group-hover:opacity-80 transition-opacity duration-700`}></div>
                      <div className="animate-[bounce_3s_infinite]">
                         {/* Icon size */}
                        <WeatherIcon size={90} className={`relative z-10 drop-shadow-xl ${weatherType.text} transition-transform duration-700 hover:scale-110 w-24 h-24 md:w-28 md:h-28`} strokeWidth={1.5} />
                      </div>
                    </div>
                    
                    <div className="text-center lg:text-left mt-2">
                      {/* Font size reduced */}
                      <div className="text-6xl md:text-6xl lg:text-7xl font-bold text-slate-800 tracking-tighter mb-1">
                        {convertTemp(weather.temp, isMetric)}°
                      </div>
                      <p className="text-xl font-medium text-slate-600 capitalize">{weatherType.label}</p>
                      <p className="text-sm text-slate-500 font-medium mt-1">Feels like {convertTemp(weather.feelsLike, isMetric)}°</p>
                    </div>
                  </div>
                )}
             </div>

             {/* Astro Data */}
             {weather && !loading && (
                <div className="mt-auto flex items-center justify-between lg:justify-start lg:gap-8 w-full px-4 py-3 bg-white/40 rounded-2xl border border-white/30 shadow-sm">
                   <div className="flex flex-col items-center">
                      <Sunrise size={20} className="text-orange-500 mb-1" />
                      <span className="text-xs font-bold text-slate-700">{formatTime(weather.sunrise)}</span>
                      <span className="text-[10px] text-slate-500 uppercase">Sunrise</span>
                   </div>
                   <div className="h-8 w-px bg-slate-300/50"></div>
                   <div className="flex flex-col items-center">
                      <Sunset size={20} className="text-indigo-500 mb-1" />
                      <span className="text-xs font-bold text-slate-700">{formatTime(weather.sunset)}</span>
                      <span className="text-[10px] text-slate-500 uppercase">Sunset</span>
                   </div>
                </div>
             )}
          </div>

          {/* Right Panel */}
          <div className="lg:col-span-8 p-6 bg-white/10 flex flex-col gap-6">
             
             {loading ? (
                <div className="h-full flex flex-col items-center justify-center space-y-4 min-h-[400px]">
                  <Loader2 size={48} className="animate-spin text-blue-500" />
                  <p className="text-slate-500 animate-pulse">Scanning atmosphere...</p>
                </div>
             ) : weather ? (
               <>
                {/* Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full">
                  <div className="flex flex-col items-center p-4 bg-white/40 rounded-2xl border border-white/30 shadow-sm hover:bg-white/60 transition-colors">
                    <Zap size={20} className="text-yellow-600 mb-2" />
                    <span className="text-base font-bold text-slate-700">{weather.uvIndex}</span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">UV Index</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-white/40 rounded-2xl border border-white/30 shadow-sm hover:bg-white/60 transition-colors">
                    <Droplets size={20} className="text-blue-500 mb-2" />
                    <span className="text-base font-bold text-slate-700">{weather.humidity}%</span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">Humidity</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-white/40 rounded-2xl border border-white/30 shadow-sm hover:bg-white/60 transition-colors">
                    <Wind size={20} className="text-teal-500 mb-2" />
                    <span className="text-base font-bold text-slate-700 text-nowrap">{convertSpeed(weather.windSpeed, isMetric)}</span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">Wind</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-white/40 rounded-2xl border border-white/30 shadow-sm hover:bg-white/60 transition-colors">
                    <Eye size={20} className="text-indigo-500 mb-2" />
                    <span className="text-base font-bold text-slate-700 whitespace-nowrap">{formatVisibility(weather.visibility, isMetric)}</span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">Vis</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-white/40 rounded-2xl border border-white/30 shadow-sm hover:bg-white/60 transition-colors">
                    <Gauge size={20} className="text-slate-600 mb-2" />
                    <span className="text-base font-bold text-slate-700">{Math.round(weather.pressure)}</span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">hPa</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-white/40 rounded-2xl border border-white/30 shadow-sm hover:bg-white/60 transition-colors">
                    <Thermometer size={20} className="text-red-500 mb-2" />
                    <span className="text-base font-bold text-slate-700">
                       {convertTemp(forecast[0]?.minTemp || 0, isMetric)}° / {convertTemp(forecast[0]?.maxTemp || 0, isMetric)}°
                    </span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">Range</span>
                  </div>
                </div>

                {/* Hourly Chart */}
                {hourly.length > 0 && (
                    <div className="p-4 bg-white/40 backdrop-blur-md border border-white/30 rounded-2xl shadow-sm h-48 md:h-64 lg:h-56 flex flex-col">
                        <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-2 shrink-0">
                            <TrendingUp size={14} /> 24-Hour Trend
                        </h3>
                        <div className="flex-1 min-h-0">
                           <WeatherChart data={hourly} isMetric={isMetric} />
                        </div>
                    </div>
                )}

                {/* Forecast Row */}
                {forecast.length > 0 && (
                  <div className="p-4 bg-white/40 backdrop-blur-md border border-white/20 rounded-2xl shadow-sm">
                    <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <CalendarDays size={14} /> 5-Day Forecast
                    </h3>
                    <div className="space-y-2 lg:space-y-0 lg:grid lg:grid-cols-5 lg:gap-2">
                      {forecast.map((day, idx) => {
                        const DayType = getWeatherType(day.code);
                        const DayIcon = DayType.icon || Sun;
                        return (
                          <div key={idx} className="flex lg:flex-col items-center justify-between lg:justify-center p-2 rounded-xl bg-white/40 hover:bg-white/60 transition-all duration-200 group cursor-default border border-transparent hover:border-white/40 lg:text-center lg:gap-2">
                            <div className="flex items-center gap-3 lg:gap-1 w-1/3 lg:w-auto lg:flex-col">
                              <span className="font-bold text-slate-700 text-sm">{day.date}</span>
                              <DayIcon size={24} className={`${DayType.text} drop-shadow-sm group-hover:scale-110 transition-transform`} />
                            </div>
                            
                            <div className="flex-1 px-4 lg:hidden">
                               <div className="w-full h-1.5 bg-slate-200/60 rounded-full overflow-hidden">
                                 <div 
                                   className={`h-full bg-gradient-to-r ${DayType.color}`} 
                                   style={{ width: `${Math.min((convertTemp(day.maxTemp, isMetric) / (isMetric ? 40 : 100)) * 100, 100)}%` }}
                                 ></div>
                               </div>
                            </div>

                            <div className="text-right w-1/4 lg:w-auto font-medium text-slate-700 text-sm">
                              <span className="block font-bold">{convertTemp(day.maxTemp, isMetric)}°</span>
                              <span className="text-slate-500 text-xs">{convertTemp(day.minTemp, isMetric)}°</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
               </>
             ) : null}
          </div>

        </div>
      </div>
    </div>
  );
}