import React, { memo, useCallback } from 'react';

const PointItem = memo(function PointItem({ point, index, onRemove, onFocus }) {
  const handleClick = useCallback(() => {
    if (onFocus) onFocus(point);
  }, [onFocus, point]);

  const handleRemove = useCallback((e) => {
    e.stopPropagation();
    onRemove(point.id);
  }, [onRemove, point.id]);

  return (
    <div className="gp-point-item d-flex align-items-center gap-2" onClick={handleClick}>
      <span className="badge" style={{ background: 'rgba(13,150,104,0.1)', color: 'var(--gp-accent)', border: '1px solid rgba(13,150,104,0.2)', fontSize: '0.68rem' }}>
        {index + 1}
      </span>
      <div className="flex-grow-1" style={{ minWidth: 0 }}>
        <div className="fw-semibold text-truncate" style={{ fontSize: '0.82rem', color: 'var(--gp-text)' }} title={point.name}>{point.name}</div>
        <small style={{ color: 'var(--gp-text-muted)', fontSize: '0.68rem' }}>
          {point.lat.toFixed(2)}°N · {point.lng.toFixed(2)}°E
        </small>
      </div>
      <button
        className="btn btn-sm p-0 d-flex align-items-center justify-content-center"
        style={{ width: 24, height: 24, color: 'var(--gp-text-muted)', borderRadius: 6 }}
        onClick={handleRemove}
        title="Remove point"
      >
        <i className="bi bi-x-lg" style={{ fontSize: '0.7rem' }}></i>
      </button>
    </div>
  );
});

export default PointItem;
