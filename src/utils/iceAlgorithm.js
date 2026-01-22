/**
 * Calculates Ice Thickness and Skating Conditions
 * 
 * Uses:
 * 1. Stefan Equation for Ice Growth: h = alpha * sqrt(FDD)
 * 2. Degree-Day Melt Model for Thawing
 * 3. Wind Fetch Analysis for Surface Smoothness
 */

export function calculateIceConditions(weather, pond) {
    const hourlyPredictions = [];

    // Initial State (Assumptions for start of data window)
    // If we fetch enough past days, we can assume 0 ice at start if warm, 
    // or carry over a baseline if it's mid-winter. 
    // For simplicity v1: Start at 0 ice if first data point > 0°C, else guess small amount?
    // Better: Start at 0 and let the 14 days of history build it up.

    let iceThickness = 0; // inches
    let snowAccumulation = 0; // inches
    let surfaceQuality = 100; // 0-100 (100 = glass smooth)

    // Constants
    const ALPHA = pond.depth === 'SHALLOW' ? 0.8 : (pond.depth === 'DEEP' ? 0.5 : 0.65);
    // Alpha: Coefficient of ice growth. 
    // Typical values: 0.3-0.5 for windy lakes, 0.5-0.7 for sheltered small lakes/rivers.
    // Adjusted: Shallow ponds freeze faster (higher alpha), Deep ponds slower.

    const MELT_FACTOR = 0.1; // inches melt per degree-day (F)

    // Surface Quality Factors
    const FETCH_FACTOR = Math.min(1.0, pond.fetch / 400); // Larger fetch = more wave potential

    const totalHours = weather.hourly.time.length;

    // Track stats for daily grouping
    let dailyFDD = 0;
    let dailyTDD = 0;
    let dailyMaxWind = 0;

    for (let i = 0; i < totalHours; i++) {
        const time = weather.hourly.time[i];
        const tempC = weather.hourly.temperature_2m[i];
        const tempF = (tempC * 9 / 5) + 32;
        const windSpeedKm = weather.hourly.windspeed_10m[i];
        const windSpeedMph = windSpeedKm * 0.621371;
        const snowfallCm = weather.hourly.snowfall[i];
        const snowfallIn = snowfallCm / 2.54;

        // --- ICE THICKNESS CALCULATION ---

        // 1. Accumulate Freezing/Thawing logic
        // We do this hourly for smoother transitions, but Stefan is typically daily.
        // Hourly approximation: FDS (Freezing Degree Seconds?) -> divide by 24 for Days

        const freezingDiff = 32 - tempF;

        if (freezingDiff > 0) {
            // FREEZING
            // Stefan Equation Increment: h_new = sqrt(h_old^2 + alpha^2 * FDD_increment)
            // But basic form h = alpha * sqrt(Sum FDD) is simpler.
            // Incremental form allows us to handle melt events in between.
            // dh = (alpha^2 * dFDD) / (2 * h) -- derivative approximation roughly

            // safer incremental approach:
            // Calculate theoretical growth if no ice existed vs adding to existing
            // Let's use a simplified incremental growth based on thermal conductivity

            // Growth slows as ice gets thicker
            // Rate ~= (TempDiff) / Thickness

            // If No Ice: Formation phase. Needs calm water.
            if (iceThickness < 0.1) {
                // Nucleation
                if (windSpeedMph < 10) {
                    iceThickness += 0.05; // Skim coat forms
                    // Initial surface set
                    surfaceQuality = Math.max(0, 100 - (windSpeedMph * 5 * FETCH_FACTOR));
                }
            } else {
                // Growth phase
                // Empirical hack for hourly: 
                // growth = (0.01 * freezingDiff) / (iceThickness + 1)
                // (+1 prevents divide by zero and simulates insulation of first inch)

                let insulatingFactor = 1.0;
                if (snowAccumulation > 0) {
                    insulatingFactor = 0.1; // Snow kills growth
                }

                const growthRate = (0.003 * freezingDiff * ALPHA * insulatingFactor) / Math.sqrt(iceThickness);
                iceThickness += growthRate;
            }

        } else {
            // THAWING (Temp > 32F)
            const thawingDiff = tempF - 32;

            // Melt from air temp
            const melt = (thawingDiff / 24) * MELT_FACTOR;
            iceThickness -= melt;

            if (iceThickness < 0) {
                iceThickness = 0;
                surfaceQuality = 100; // Reset canvas if melted
                snowAccumulation = 0;
            } else {
                // Define surface degradation from melt
                surfaceQuality -= (melt * 10);
            }
        }

        // --- SNOW & SURFACE LOGIC ---

        if (snowfallIn > 0) {
            // If freezing, accumulates
            if (tempF < 32) {
                snowAccumulation += snowfallIn;
                // Snow ruins skating surface usually
                surfaceQuality -= (snowfallIn * 20);
            } else {
                // Wet snow / slush
                surfaceQuality -= (snowfallIn * 30);
            }
        }

        // Wind effects on open water (if ice is thin)
        if (iceThickness < 1.0 && windSpeedMph > 10) {
            // Breakup risk
            if (iceThickness < 0.5) {
                iceThickness = 0; // Broken up
                surfaceQuality = 50; // Slushy mess
            }
        }

        // Cap Quality
        surfaceQuality = Math.max(0, Math.min(100, surfaceQuality));

        // determine status
        let status = 'too thin';
        if (iceThickness >= 4) {
            if (surfaceQuality > 90) status = 'magic';
            else if (surfaceQuality > 80) status = 'prime';
            else if (surfaceQuality > 50) status = 'rough';
            else status = 'snow/rough';
        } else if (iceThickness >= 2) {
            status = 'risky';
        }

        // Add to predictions
        hourlyPredictions.push({
            time: time,
            iceThickness: parseFloat(iceThickness.toFixed(2)),
            surfaceQuality: Math.round(surfaceQuality),
            snowDepth: parseFloat(snowAccumulation.toFixed(1)),
            status: status,
            tempF: Math.round(tempF),
            windMph: Math.round(windSpeedMph)
        });
    }

    return hourlyPredictions;
}
