'use server';

import { format } from 'date-fns';
import { WeatherData, WeatherServiceInput, WeatherServiceOutput } from '@/lib/types';

const WEATHER_CACHE_SECONDS = 600;

function mapWmoCodeToWeather(code: number): { description: string; icon: string } {
  if (code === 0) return { description: 'clear sky', icon: '01d' };
  if (code <= 2) return { description: 'partly cloudy', icon: '02d' };
  if (code === 3) return { description: 'overcast clouds', icon: '04d' };
  if (code === 45 || code === 48) return { description: 'misty / fog', icon: '50d' };
  if (code >= 51 && code <= 67) return { description: 'light rain', icon: '10d' };
  if (code >= 71 && code <= 77) return { description: 'snow', icon: '13d' };
  if (code >= 80 && code <= 82) return { description: 'rain showers', icon: '09d' };
  if (code >= 95) return { description: 'thunderstorm', icon: '11d' };
  return { description: 'scattered clouds', icon: '03d' };
}

function buildRecommendation(temp: number, humidity: number, wind: number): string {
  if (temp >= 35) return 'Water crops early in the morning or evening and provide shade where possible.';
  if (humidity >= 80) return 'Watch for fungal disease and avoid unnecessary irrigation today.';
  if (wind >= 30) return 'Avoid spraying in strong winds and secure young plants.';
  return 'Conditions look suitable for routine field work; check soil moisture before irrigating.';
}

async function getOpenMeteoWeather({ lat, lon }: WeatherServiceInput): Promise<WeatherServiceOutput> {
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max&timezone=auto&forecast_days=5`;
  const geoUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;

  const [weatherRes, geoRes] = await Promise.all([
    fetch(weatherUrl, { next: { revalidate: WEATHER_CACHE_SECONDS }, signal: AbortSignal.timeout(8000) }),
    fetch(geoUrl, {
      headers: { 'User-Agent': 'KrishiMitraApp/1.0' },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    }).catch(() => null),
  ]);

  if (!weatherRes.ok) {
    throw new Error(`Weather service failed: ${weatherRes.statusText}`);
  }

  const raw = await weatherRes.json();
  const current = raw.current;
  if (!current) throw new Error('Open-Meteo returned incomplete weather data.');

  let locationName = 'Current Location';
  if (geoRes && geoRes.ok) {
    const geo = await geoRes.json();
    const addr = geo?.address;
    locationName = addr?.city || addr?.town || addr?.village || addr?.state_district || addr?.state || locationName;
  }

  const temp = Math.round(current.temperature_2m);
  const humidity = Math.round(current.relative_humidity_2m ?? 50);
  const wind = Math.round(current.wind_speed_10m ?? 0);
  const currentMapped = mapWmoCodeToWeather(Number(current.weather_code ?? 0));

  const dailyTimes: string[] = raw.daily?.time ?? [];
  const dailyTemps: number[] = raw.daily?.temperature_2m_max ?? [];
  const dailyCodes: number[] = raw.daily?.weather_code ?? [];

  const forecast = dailyTimes.slice(0, 5).map((dateStr, idx) => {
    const mapped = mapWmoCodeToWeather(Number(dailyCodes[idx] ?? 0));
    return {
      day: format(new Date(dateStr), 'EEE'),
      temp: Math.round(dailyTemps[idx] ?? temp),
      description: mapped.description,
      icon: mapped.icon,
    };
  });

  return {
    weather: {
      current: {
        temp,
        description: currentMapped.description,
        icon: currentMapped.icon,
        humidity,
        wind,
        recommendation: buildRecommendation(temp, humidity, wind),
      },
      forecast,
    },
    locationName,
  };
}

export async function getWeatherData({ lat, lon }: WeatherServiceInput): Promise<WeatherServiceOutput> {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
    return getOpenMeteoWeather({ lat, lon });
  }

  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
  const response = await fetch(url, {
    next: { revalidate: WEATHER_CACHE_SECONDS },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    // Fall back to Open-Meteo if OpenWeatherMap key is not yet active (401) or unavailable
    return getOpenMeteoWeather({ lat, lon });
  }

  const rawData = await response.json();
  const current = rawData.list?.[0];
  if (!current || !rawData.city?.name) return getOpenMeteoWeather({ lat, lon });

  const temp = Math.round(current.main.temp);
  const wind = Math.round(current.wind.speed * 3.6);
  const recommendation = buildRecommendation(temp, current.main.humidity, wind);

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
