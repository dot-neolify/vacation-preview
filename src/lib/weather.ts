export interface CurrentWeather {
  temperature: number
  windSpeed: number
  weatherCode: number
  isDay: boolean
}

export interface DailyForecast {
  date: string
  max: number
  min: number
  weatherCode: number
  precipitationProbability: number
}

export interface WeatherData {
  current: CurrentWeather
  daily: DailyForecast[]
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  timezone: string,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.searchParams.set('latitude', String(latitude))
  url.searchParams.set('longitude', String(longitude))
  url.searchParams.set('current', 'temperature_2m,weather_code,wind_speed_10m,is_day')
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
  )
  url.searchParams.set('timezone', timezone || 'auto')
  url.searchParams.set('forecast_days', '6')

  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error('The forecast is unavailable for this place right now.')
  const data = await res.json()

  const daily: DailyForecast[] = (data.daily?.time ?? []).map((date: string, i: number) => ({
    date,
    max: data.daily.temperature_2m_max[i],
    min: data.daily.temperature_2m_min[i],
    weatherCode: data.daily.weather_code[i],
    precipitationProbability: data.daily.precipitation_probability_max?.[i] ?? 0,
  }))

  return {
    current: {
      temperature: data.current.temperature_2m,
      windSpeed: data.current.wind_speed_10m,
      weatherCode: data.current.weather_code,
      isDay: data.current.is_day === 1,
    },
    daily,
  }
}

interface WeatherStyle {
  label: string
  emoji: string
}

const WEATHER_CODES: Record<number, WeatherStyle> = {
  0: { label: 'Clear sky', emoji: '☀️' },
  1: { label: 'Mostly clear', emoji: '🌤️' },
  2: { label: 'Partly cloudy', emoji: '⛅' },
  3: { label: 'Overcast', emoji: '☁️' },
  45: { label: 'Fog', emoji: '🌫️' },
  48: { label: 'Icy fog', emoji: '🌫️' },
  51: { label: 'Light drizzle', emoji: '🌦️' },
  53: { label: 'Drizzle', emoji: '🌦️' },
  55: { label: 'Dense drizzle', emoji: '🌧️' },
  56: { label: 'Freezing drizzle', emoji: '🌧️' },
  57: { label: 'Freezing drizzle', emoji: '🌧️' },
  61: { label: 'Light rain', emoji: '🌦️' },
  63: { label: 'Rain', emoji: '🌧️' },
  65: { label: 'Heavy rain', emoji: '🌧️' },
  66: { label: 'Freezing rain', emoji: '🌧️' },
  67: { label: 'Freezing rain', emoji: '🌧️' },
  71: { label: 'Light snow', emoji: '🌨️' },
  73: { label: 'Snow', emoji: '🌨️' },
  75: { label: 'Heavy snow', emoji: '❄️' },
  77: { label: 'Snow grains', emoji: '❄️' },
  80: { label: 'Rain showers', emoji: '🌦️' },
  81: { label: 'Rain showers', emoji: '🌧️' },
  82: { label: 'Violent showers', emoji: '⛈️' },
  85: { label: 'Snow showers', emoji: '🌨️' },
  86: { label: 'Heavy snow showers', emoji: '❄️' },
  95: { label: 'Thunderstorm', emoji: '⛈️' },
  96: { label: 'Thunderstorm with hail', emoji: '⛈️' },
  99: { label: 'Severe thunderstorm', emoji: '⛈️' },
}

export function describeWeatherCode(code: number): WeatherStyle {
  return WEATHER_CODES[code] ?? { label: 'Unsettled', emoji: '🌡️' }
}

export function formatDay(dateIso: string, index: number): string {
  if (index === 0) return 'Today'
  const date = new Date(dateIso)
  return date.toLocaleDateString('en-US', { weekday: 'short' })
}
