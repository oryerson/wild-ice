export async function getPondWeather(lat, lon) {
    // We need PAST days to calculate accumulated Freezing Degree Days (FDD)
    // and wind history for surface quality.
    // Fetching 7 past days + 3 forecast days.
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,windspeed_10m,winddirection_10m,precipitation,snowfall,cloudcover&past_days=14&forecast_days=7`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Weather fetch failed');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("API Error", error);
        return null;
    }
}
