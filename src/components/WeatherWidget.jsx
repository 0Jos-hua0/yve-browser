import React, { useState, useEffect } from 'react';

const weatherEmoji = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️', 51: '🌦️', 53: '🌦️', 55: '🌧️',
  61: '🌧️', 63: '🌧️', 65: '🌧️', 71: '🌨️', 73: '🌨️', 75: '🌨️',
  80: '🌦️', 81: '🌧️', 82: '🌧️', 95: '⛈️', 96: '⛈️', 99: '⛈️'
};

const WeatherWidget = () => {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const { ipcRenderer } = window.require('electron');
        const locResult = await ipcRenderer.invoke('fetch:location');
        if (!locResult.ok) throw new Error('location failed');
        const lat = locResult.data.latitude;
        const lon = locResult.data.longitude;
        
        const weatherResult = await ipcRenderer.invoke('fetch:weather', lat, lon);
        if (!weatherResult.ok) throw new Error('weather failed');
        const data = weatherResult.data;
        
        setWeather({
          temp: Math.round(data.current.temperature_2m),
          feels: Math.round(data.current.apparent_temperature),
          code: data.current.weather_code,
          high: Math.round(data.daily.temperature_2m_max[0]),
          low: Math.round(data.daily.temperature_2m_min[0])
        });
      } catch (err) {
        setError(true);
      }
    };
    fetchWeather();
  }, []);

  if (error || !weather) {
    return (
      <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4 text-white w-44 shadow-lg flex flex-col justify-center items-center h-24">
        <span className="text-2xl mb-1 drop-shadow-md">🌤️</span>
        <span className="text-xs font-semibold opacity-80 drop-shadow-md">Weather unavailable</span>
      </div>
    );
  }

  const emoji = weatherEmoji[weather.code] || '🌤️';

  return (
    <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4 text-white w-44 shadow-lg h-24 flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <span className="text-3xl drop-shadow-lg">{emoji}</span>
        <span className="text-2xl tracking-tight drop-shadow-lg font-medium">{weather.temp}°</span>
      </div>
      <div className="flex flex-col text-[10px] font-semibold opacity-90 drop-shadow-md">
        <span>Feels like {weather.feels}°</span>
        <span className="opacity-80">H: {weather.high}° • L: {weather.low}°</span>
      </div>
    </div>
  );
};

export default WeatherWidget;
