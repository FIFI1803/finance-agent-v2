import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Get user's approximate location via IP geolocation (free, no key)
    const geoRes = await fetch('https://ipapi.co/json/', { next: { revalidate: 3600 } })
    const geo = await geoRes.json()
    const { latitude, longitude, city } = geo

    // Fetch weather from Open-Meteo (free, no API key)
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weathercode&timezone=auto`,
      { next: { revalidate: 1800 } }
    )
    const weather = await weatherRes.json()
    const temp = Math.round(weather.current?.temperature_2m ?? 0)
    const code = weather.current?.weathercode ?? 0

    // WMO weather codes → condition string
    const condition = weatherCodeToCondition(code)

    return NextResponse.json({ temp, condition, city: city ?? 'Unknown' })
  } catch {
    return NextResponse.json({ temp: null, condition: 'Unknown', city: 'Unknown' })
  }
}

function weatherCodeToCondition(code: number): string {
  if (code === 0) return 'Clear'
  if (code <= 3) return 'Partly Cloudy'
  if (code <= 9) return 'Overcast'
  if (code <= 19) return 'Foggy'
  if (code <= 29) return 'Drizzle'
  if (code <= 39) return 'Rain'
  if (code <= 49) return 'Foggy'
  if (code <= 59) return 'Drizzle'
  if (code <= 69) return 'Rain'
  if (code <= 79) return 'Snow'
  if (code <= 84) return 'Rain showers'
  if (code <= 94) return 'Thunderstorm'
  return 'Storm'
}