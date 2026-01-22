import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icon issue in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Helper for colored pins
const getStatusIcon = (status) => {
    let filter = '';
    const s = status.toLowerCase();

    // Approximate hue rotations from default Blue
    if (s.includes('magic')) filter = 'hue-rotate(60deg) brightness(1.2)'; // Purple/Gold-ish
    else if (s.includes('prime')) filter = 'hue-rotate(-90deg)'; // Green
    else if (s.includes('risky')) filter = 'hue-rotate(160deg)'; // Orange/Yellow
    else if (s.includes('too') || s.includes('unsafe')) filter = 'hue-rotate(140deg)'; // Red
    else if (s.includes('rough')) filter = 'grayscale(100%)'; // Grey

    return L.divIcon({
        className: 'custom-pin',
        html: `<img src="${icon}" style="display: block; width: 25px; height: 41px; filter: ${filter};" />`,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    });
};

export function MapView({ ponds, onSelectPond }) {
    // Center roughly on Northampton
    const position = [42.33, -72.63];

    return (
        <div>
            <div style={{ margin: '0 15px' }}>
                <p style={{ fontFamily: '"Comic Sans MS", "Chalkboard SE", sans-serif' }}>✨ click a pond for more: ✨</p>
            </div>

            <div className="map-container">
                <MapContainer center={position} zoom={11} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {ponds.map(pond => (
                        <Marker
                            key={pond.id}
                            position={[pond.lat, pond.lon]}
                            icon={getStatusIcon(pond.current ? pond.current.status : 'too thin')}
                            eventHandlers={{
                                click: () => onSelectPond(pond),
                            }}
                        >
                            <Popup>
                                <strong>{pond.name}</strong><br />
                                {pond.current ? (
                                    <>
                                        Status: <span style={{ textTransform: 'lowercase' }}>{pond.current.status}</span><br />
                                        Ice: {pond.current.iceThickness.toFixed(1)}"<br />
                                        <a onClick={() => onSelectPond(pond)} style={{ textDecoration: 'underline', color: 'blue', cursor: 'pointer' }}>
                                            view details
                                        </a>
                                    </>
                                ) : 'Loading...'}
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>

            {/* List View below map for easier access */}
            <div style={{ margin: '15px' }}>
                <h2>Locations List</h2>
                <ul>
                    {ponds.map(pond => (
                        <li key={pond.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <a onClick={() => onSelectPond(pond)} style={{ fontWeight: 'bold' }}>
                                {pond.name}
                            </a>
                            <span>
                                {pond.current ? (
                                    <span className={`status-badge status-${pond.current.status.split('/')[0]}`}>
                                        {pond.current.status} ({pond.current.iceThickness.toFixed(1)}")
                                    </span>
                                ) : '...'}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
