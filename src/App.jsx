import React, { useState, useCallback } from 'react';
import useMapPoints from './hooks/useMapPoints';
import Sidebar from './components/Sidebar/Sidebar';
import MapView, { EMIRATES } from './components/MapView/MapView';
import './styles/variables.css';
import './styles/index.css';

function App() {
  const { points, addPoint, removePoint, clearAll } = useMapPoints();
  const [pendingClick, setPendingClick] = useState(null);
  const [modalName, setModalName] = useState("");
  const [activeEmirate, setActiveEmirate] = useState(EMIRATES[0].id);
  const [minDistance, setMinDistance] = useState("0");
  const [toastMessage, setToastMessage] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);

  const handleMapClick = useCallback(({ lat, lng }) => {
    const minMeters = parseFloat(minDistance) || 0;
    if (minMeters > 0 && points.length > 0) {
      for (const p of points) {
        /* haversine formula for geodetic accuracy */
        const R = 6371e3;
        const p1 = lat * Math.PI / 180;
        const p2 = p.lat * Math.PI / 180;
        const dp = (p.lat - lat) * Math.PI / 180;
        const dl = (p.lng - lng) * Math.PI / 180;
        const a = Math.sin(dp / 2) * Math.sin(dp / 2) +
                  Math.cos(p1) * Math.cos(p2) *
                  Math.sin(dl / 2) * Math.sin(dl / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;
        if (distance < minMeters) {
          setToastMessage(`Cannot add point within ${distance.toFixed(1)}m of "${p.name}" (min: ${minMeters}m)`);
          setTimeout(() => setToastMessage(null), 4000);
          return;
        }
      }
    }
    setPendingClick({ lat, lng });
    setModalName("");
  }, [minDistance, points]);

  const handleConfirm = useCallback(() => {
    if (!modalName.trim() || !pendingClick) return;
    addPoint(modalName.trim(), pendingClick.lat, pendingClick.lng, activeEmirate);
    setPendingClick(null);
    setModalName("");
  }, [modalName, pendingClick, activeEmirate, addPoint]);

  const closeModal = useCallback(() => setPendingClick(null), []);

  const handleBackdropClick = useCallback((e) => {
    if (e.target === e.currentTarget) closeModal();
  }, [closeModal]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && modalName.trim()) handleConfirm();
    if (e.key === 'Escape') closeModal();
  }, [modalName, handleConfirm, closeModal]);

  return (
    <div className="gp-app">
      <Sidebar
        points={points}
        onRemove={removePoint}
        onClearAll={clearAll}
        onFocus={setSelectedPoint}
      />
      <MapView
        points={points}
        onMapClick={handleMapClick}
        activeEmirate={activeEmirate}
        setActiveEmirate={setActiveEmirate}
        minDistance={minDistance}
        setMinDistance={setMinDistance}
        selectedPoint={selectedPoint}
      />

      {toastMessage && (
        <div className="gp-toast">
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 mb-0 shadow" style={{ fontSize: '0.78rem' }}>
            <i className="bi bi-exclamation-triangle-fill"></i>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {pendingClick && (
        <div className="gp-backdrop" onClick={handleBackdropClick}>
          <div className="card shadow border-0" style={{ width: 340 }}>
            <div className="card-body p-4">
              <div className="d-flex align-items-center gap-2 mb-3">
                <i className="bi bi-geo-alt-fill fs-5" style={{ color: 'var(--gp-accent)' }}></i>
                <h6 className="mb-0 fw-bold">Name this point</h6>
              </div>

              <div className="rounded-2 px-3 py-2 mb-3" style={{ background: 'var(--gp-elevated)', border: '1px solid var(--gp-border)', fontSize: '0.75rem', color: 'var(--gp-accent)', letterSpacing: '0.5px' }}>
                {pendingClick.lat.toFixed(5)}°N &nbsp;·&nbsp; {pendingClick.lng.toFixed(5)}°E
              </div>

              <input
                className="form-control form-control-sm mb-3"
                value={modalName}
                onChange={(e) => setModalName(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="e.g. Office, Site A, Tower B..."
                autoFocus
              />

              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-sm btn-outline-secondary" onClick={closeModal}>Cancel</button>
                <button
                  className="btn btn-sm text-white"
                  style={{ background: 'var(--gp-accent)' }}
                  onClick={handleConfirm}
                  disabled={!modalName.trim()}
                >
                  Add Point
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
