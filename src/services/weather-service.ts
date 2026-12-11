'use server';

import { format } from 'date-fns';
import { WeatherData, WeatherServiceInput, WeatherServiceOutput } from '@/lib/types';

const WEATHER_CACHE_SECONDS = 600;

export async function getWeatherData({ lat, lon }: WeatherServiceInput): Promise<WeatherServiceOutput> {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
    throw new Error('OpenWeather API key is not configured. Add OPENWEATHER_API_KEY to .env.local.');
  }

  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
  const response = await fetch(url, {
    next: { revalidate: WEATHER_CACHE_SECONDS },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(response.status === 401 ? 'OpenWeather API key is invalid.' : `Weather service failed: ${response.statusText}`);
  }

  const rawData = await response.json();
  const current = rawData.list?.[0];
  if (!current || !rawData.city?.name) throw new Error('Weather service returned incomplete data.');

  const temp = Math.round(current.main.temp);
  const wind = Math.round(current.wind.speed * 3.6);
  const recommendation = temp >= 35
    ? 'Water crops early in the morning or evening and provide shade where possible.'
    : current.main.humidity >= 80
      ? 'Watch for fungal disease and avoid unnecessary irrigation today.'
      : wind >= 30
        ? 'Avoid spraying in strong winds and secure young plants.'
        : 'Conditions look suitable for routine field work; check soil moisture before irrigating.';

  const dailyForecasts: Record<string, any> = {};
  rawData.list.forEach((item: any) => {
    const day = format(new Date(item.dt * 1000), 'yyyy-MM-dd');
    if (!dailyForecasts[day] && item.dt_txt.includes('12:00:00')) dailyForecasts[day] = item;
  });

  const forecast = Object.values(dailyForecasts).slice(0, 5).map((day: any) => ({
    day: format(new Date(day.dt * 1000), 'EEE'),
    temp: Math.round(day.main.temp),
    description: day.weather[0].description,
    icon: day.weather[0].icon,
  }));

  const weather: WeatherData = {
    current: {
      temp,
      description: current.weather[0].description,
      icon: current.weather[0].icon,
      humidity: current.main.humidity,
      wind,
      recommendation,
    },
    forecast,
  };

  return { weather, locationName: rawData.city.name };
}
