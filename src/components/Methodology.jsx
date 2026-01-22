// Full file replacement since previous attempts failed and it's small enough to be safer
export function Methodology({ onBack }) {
    return (
        <div style={{ padding: '0 15px', maxWidth: '800px' }}>
            <div style={{ marginTop: '15px' }}>
                <a onClick={onBack} style={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline' }}>&lt; return to main page</a>
            </div>

            <h1>Methodology</h1>

            <div style={{
                border: '1px solid #ccc',
                padding: '15px',
                marginBottom: '20px',
                fontSize: '14px',
                backgroundColor: '#fafafa',
            }}>
                <h3>condition key</h3>
                <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                    <li><span className="status-badge status-magic">magic</span>: Ice &ge; 4 inches, Surface Quality &gt; 90. Perfection.</li>
                    <li><span className="status-badge status-prime">prime</span>: Ice &ge; 4 inches, Surface Quality &gt; 80.</li>
                    <li><span className="status-badge status-rough">rough</span>: Safe thickness (&ge; 4"), but rough surface (Quality 50-80).</li>
                    <li><span className="status-badge status-risky">risky</span>: Thin ice (2-4 inches). you might fall in.</li>
                    <li><span className="status-badge status-too">too thin</span>: Less than 2 inches of ice or open water.</li>
                </ul>
            </div>

            <p style={{ fontFamily: '"Comic Sans MS", "Chalkboard SE", sans-serif', color: '#666', fontStyle: 'italic' }}>
                (science below)
            </p>

            <h2>1. Ice Thickness Algorithm</h2>
            <p>
                The Stefan Equation (Josef Stefan, 1891) is used to calculate ice thickness based on pond depth and how long its been cold.
            </p>
            <div style={{
                backgroundColor: '#f8f9fa',
                border: '1px solid #e9ecef',
                padding: '15px',
                fontFamily: "Courier New",
                fontSize: '13px'
            }}>
                h = &alpha; * &radic;(FDD)
            </div>

            <h3>Freezing Degree Days (FDD)</h3>
            <p>
                FDD is the accumulated sum of degrees below freezing over time. The model calculates this hourly using historical and forecast data from the <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo API</a>.
            </p>
            <div style={{
                backgroundColor: '#f8f9fa',
                border: '1px solid #e9ecef',
                padding: '15px',
                fontFamily: "Courier New",
                fontSize: '13px',
                marginTop: '10px'
            }}>
                FDD_daily = (32&deg;F - AverageDailyTemp&deg;F)
                <br />
                Total_FDD = &Sigma; max(0, FDD_daily)
            </div>

            <p>
                Where:
                <br />&bull; <strong>h</strong> is Ice Thickness (inches).
                <br />&bull; <strong>&alpha;</strong> is the coefficient of growth (0.5 - 0.8 depending on pond depth and wind exposure).
            </p>

            <h2>2. Ice Quality</h2>
            <p>
                black ice needs calm winds while freezing. Wind creates waves that freeze into bumps.
            </p>
            <p>
                A Surface Quality Score (0-100) is calculated based on how windy it was when the ice formed.
            </p>

            <div style={{
                backgroundColor: '#f8f9fa',
                border: '1px solid #e9ecef',
                padding: '15px',
                fontFamily: "Courier New",
                fontSize: '13px'
            }}>
                FetchFactor = min(1.0, PondFetch / 400m)
                <br /><br />
                Penalty = WindSpeed_mph * 5 * FetchFactor
                <br />
                SurfaceScore = 100 - Penalty - (SnowAccumulation * 20)
            </div>

            <p>
                <strong>Wind Fetch</strong> is the uninterrupted distance over water that wind can blow.
                Larger ponds (like the Oxbow) have higher fetch, allowing larger waves to form even in moderate wind, potentially creating rougher ice compared to small protected ponds (like Puffers).
            </p>

            <h2>3. Snow Impact</h2>
            <p>
                Snow is the enemy.
                <br />1. <strong>Insulation</strong>: Snow blankets the ice, keeping it warm and stopping it from getting thicker.
                <br />2. <strong>Surface</strong>: Snow freezes into a bumpy, white mess that is half as strong as clear transparent ice.
                <br />
                Heavy penalties are applied to Surface Quality when snow accumulates.
            </p>

            <div style={{ marginTop: '30px', borderTop: '1px solid #ccc', paddingTop: '10px', fontSize: '12px', color: '#666' }}>
                <strong>References:</strong><br />
                Stefan, J. (1891). "Über die Theorie der Eisbildung, insbesondere über die Eisbildung im Polarmeere".<br />
                Ashton, G. D. (1989). "Thin ice growth". Water Resources Research.
            </div>
        </div>
    );
}
