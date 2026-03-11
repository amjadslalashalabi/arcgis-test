import React, { useMemo, memo } from 'react';
import PointItem from '../PointItem/PointItem';
import { EMIRATES } from '../MapView/MapView';

const Sidebar = memo(function Sidebar({ points, onRemove, onClearAll, onFocus }) {
  const hasPoints = points.length > 0;

  const groupedPoints = useMemo(() => {
    const groups = {};
    EMIRATES.forEach(e => groups[e.id] = []);
    points.forEach(point => {
      const eId = point.emirateId || 'dubai';
      if (groups[eId]) groups[eId].push(point);
    });
    return groups;
  }, [points]);

  return (
    <div className="gp-sidebar">
      <div className="gp-sidebar-header">
        <div className="d-flex align-items-center gap-2 mb-1">
          <div className="gp-logo-dot"></div>
          <span className="fw-bold fs-5" style={{ color: 'var(--gp-text)' }}>GeoPin</span>
        </div>
        <small className="text-uppercase" style={{ fontSize: '0.6rem', letterSpacing: '2px', color: 'var(--gp-text-muted)' }}>
          Map Point Manager
        </small>
      </div>

      <div className="d-flex align-items-center justify-content-between px-3 pt-3 pb-2">
        <span className="text-uppercase fw-bold" style={{ fontSize: '0.65rem', letterSpacing: '2px', color: 'var(--gp-text-muted)' }}>Points</span>
        <span className="badge rounded-pill text-white" style={{ background: 'var(--gp-accent)', fontSize: '0.68rem' }}>{points.length}</span>
      </div>

      <div className="gp-points-list">
        {hasPoints ? (
          EMIRATES.map(emirate => {
            const ep = groupedPoints[emirate.id];
            if (ep.length === 0) return null;
            return (
              <div key={emirate.id} className="mb-3">
                <div className="gp-emirate-header d-flex align-items-center">
                  <span className="rounded-circle d-inline-block me-2" style={{ width: 6, height: 6, background: 'var(--gp-accent)' }}></span>
                  {emirate.label}
                  <span className="ms-auto badge" style={{ background: 'var(--gp-elevated)', color: 'var(--gp-text-sec)', fontSize: '0.6rem' }}>{ep.length}</span>
                </div>
                {ep.map((point, i) => (
                  <PointItem key={point.id} point={point} index={i} onRemove={onRemove} onFocus={onFocus} />
                ))}
              </div>
            );
          })
        ) : (
          <div className="text-center py-5">
            <div style={{ fontSize: 36, opacity: 0.3 }}>📍</div>
            <div className="mt-2 fw-semibold" style={{ color: 'var(--gp-text-muted)', fontSize: '0.82rem' }}>No points yet</div>
            <small style={{ color: 'var(--gp-text-muted)', opacity: 0.7 }}>Click the map to drop a pin</small>
          </div>
        )}
      </div>

      <div className="gp-sidebar-footer">
        <button
          className="btn btn-sm btn-outline-danger w-100 text-uppercase"
          style={{ letterSpacing: '1px', fontSize: '0.7rem' }}
          onClick={onClearAll}
          disabled={!hasPoints}
        >
          <i className="bi bi-trash3 me-1"></i>Clear All
        </button>
      </div>
    </div>
  );
});

export default Sidebar;
