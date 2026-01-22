import { Comments } from './Comments';

export function PondDetail({ pond, onBack }) {
    if (!pond) return <div>Loading...</div>;

    // Filter to future only
    const now = new Date();
    const futurePredictions = pond.predictions.filter(p => new Date(p.time) > now);

    // Group by Day
    const days = {};
    futurePredictions.forEach(p => {
        const d = new Date(p.time).toLocaleDateString();
        if (!days[d]) days[d] = [];
        days[d].push(p);
    });

    return (
        <div>
            <div style={{ margin: '15px' }}>
                <a onClick={onBack} style={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline' }}>&lt; return to map</a>
            </div>

            <h2>{pond.name}</h2>
            <div style={{ padding: '0 15px' }}>
                <p>
                    <strong>Location:</strong> {pond.location}<br />
                    <strong>Fetch:</strong> {pond.fetch}m | <strong>Depth:</strong> {pond.depth}<br />
                    <strong>Current Ice:</strong> {pond.current.iceThickness.toFixed(1)}" <br />
                    <strong>Surface Score:</strong> {pond.current.surfaceQuality}/100 <br />
                    <strong>Status:</strong> <span className={`status-badge status-${pond.current.status.split('/')[0]}`}>{pond.current.status}</span>
                </p>

                <h3>3-Day Forecast</h3>
                <div style={{ overflowX: 'auto' }}>
                    {Object.keys(days).slice(0, 3).map(dateStr => (
                        <div key={dateStr} style={{ marginBottom: '20px' }}>
                            <div style={{ fontWeight: 'bold', borderBottom: '1px solid #ddd', paddingBottom: '3px', marginBottom: '5px' }}>
                                {new Date(dateStr).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                            </div>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Ice (in)</th>
                                        <th>Qual</th>
                                        <th>Status</th>
                                        <th>Temp</th>
                                        <th>Wind</th>
                                        <th>Snow</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {days[dateStr]
                                        .filter(p => {
                                            const h = new Date(p.time).getHours();
                                            return [9, 12, 15, 18].includes(h);
                                        })
                                        .map((p, idx) => (
                                            <tr key={idx} style={{ backgroundColor: p.iceThickness >= 4 && p.surfaceQuality > 50 ? '#f0fff0' : 'white' }}>
                                                <td>{new Date(p.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase()}</td>
                                                <td>{p.iceThickness.toFixed(1)}"</td>
                                                <td>{p.surfaceQuality}</td>
                                                <td>
                                                    <span style={{ fontSize: '11px' }} className={`status-badge status-${p.status.split('/')[0]}`}>
                                                        {p.status}
                                                    </span>
                                                </td>
                                                <td>{p.tempF}°</td>
                                                <td>{p.windMph} mph</td>
                                                <td>{p.snowDepth > 0 ? `${p.snowDepth}"` : '-'}</td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    ))}
                </div>

                <Comments pondId={pond.id} />
            </div>
        </div>
    );
}
