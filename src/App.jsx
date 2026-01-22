import { useState, useEffect } from 'react';
import { PONDS } from './data/ponds';
import { getPondWeather } from './services/weather';
import { calculateIceConditions } from './utils/iceAlgorithm';
import { MapView } from './components/MapView';
import { PondDetail } from './components/PondDetail';
import { Methodology } from './components/Methodology';
import './index.css';

function App() {
  const [view, setView] = useState('map'); // 'map', 'detail', 'methodology'
  const [selectedPond, setSelectedPond] = useState(null);
  const [pondsData, setPondsData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const results = [];
      for (const pond of PONDS) {
        const weather = await getPondWeather(pond.lat, pond.lon);
        if (weather) {
          const predictions = calculateIceConditions(weather, pond);
          // Get current condition (closest to now)
          const now = new Date();
          const current = predictions.find(p => new Date(p.time) > now) || predictions[predictions.length - 1];

          results.push({
            ...pond,
            current,
            predictions
          });
        } else {
          results.push({ ...pond, error: true });
        }
      }
      setPondsData(results);
      setLoading(false);
    }
    fetchData();
  }, []);

  const handleSelectPond = (pond) => {
    setSelectedPond(pond);
    setView('detail');
  };

  return (
    <div className="app-container">
      <div className="nav-bar">
        <a onClick={() => setView('map')}>western mass wild ice</a>
        <span>|</span>
        <a onClick={() => setView('methodology')}>methodology</a>
      </div>

      <h1>western mass wild ice</h1>

      {loading ? (
        <div style={{ padding: '20px' }}>loading weather data...</div>
      ) : (
        <>
          {view === 'map' && (
            <MapView ponds={pondsData} onSelectPond={handleSelectPond} />
          )}

          {view === 'detail' && selectedPond && (
            <PondDetail
              pond={selectedPond}
              onBack={() => setView('map')}
            />
          )}

          {view === 'methodology' && (
            <Methodology onBack={() => setView('map')} />
          )}
        </>
      )}
    </div>
  );
}

export default App;
