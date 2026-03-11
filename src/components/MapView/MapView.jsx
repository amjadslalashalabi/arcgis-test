import React, { useEffect, useRef, useState, useCallback, memo } from 'react';
import Map from "@arcgis/core/Map";
import MapViewLib from "@arcgis/core/views/MapView";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import Graphic from "@arcgis/core/Graphic";
import Point from "@arcgis/core/geometry/Point";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol";

export const BASEMAPS = [
  { id: 'streets-vector', label: 'Streets' },
  { id: 'topo-vector', label: 'Topographic' },
  { id: 'satellite', label: 'Satellite' },
  { id: 'gray-vector', label: 'Light Gray' }
];

export const EMIRATES = [
  { id: 'dubai', label: 'Dubai', center: [55.2708, 25.2048] },
  { id: 'abudhabi', label: 'Abu Dhabi', center: [54.3773, 24.4539] },
  { id: 'sharjah', label: 'Sharjah', center: [55.4121, 25.3463] },
  { id: 'ajman', label: 'Ajman', center: [55.4797, 25.4052] },
  { id: 'rak', label: 'Ras Al Khaimah', center: [55.9432, 25.7895] },
  { id: 'fujairah', label: 'Fujairah', center: [56.3265, 25.1288] },
  { id: 'uaq', label: 'Umm Al Quwain', center: [55.5552, 25.5647] }
];

const MapView = memo(function MapView({
  points, onMapClick, activeEmirate, setActiveEmirate,
  minDistance, setMinDistance, selectedPoint
}) {
  const mapDiv = useRef(null);
  const viewRef = useRef(null);
  const mapRef = useRef(null);
  const graphicsLayerRef = useRef(null);

  const [clickedCoords, setClickedCoords] = useState(null);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [activeBasemap, setActiveBasemap] = useState(BASEMAPS[0].id);

  const onMapClickRef = useRef(onMapClick);
  useEffect(() => { onMapClickRef.current = onMapClick; }, [onMapClick]);

  useEffect(() => {
    if (!mapDiv.current) return;
    const graphicsLayer = new GraphicsLayer({ elevationInfo: { mode: "on-the-ground" } });
    graphicsLayerRef.current = graphicsLayer;

    const map = new Map({ basemap: activeBasemap });
    mapRef.current = map;
    map.add(graphicsLayer);

    const view = new MapViewLib({
      container: mapDiv.current,
      map, center: EMIRATES[0].center, zoom: 11,
      ui: { components: ["zoom", "compass"] }
    });
    viewRef.current = view;

    view.on("click", (event) => {
      const { mapPoint } = event;
      setClickedCoords({ lat: mapPoint.latitude, lng: mapPoint.longitude });
      if (onMapClickRef.current) onMapClickRef.current({ lat: mapPoint.latitude, lng: mapPoint.longitude });
    });

    view.on("pointer-move", (event) => {
      view.hitTest(event).then((response) => {
        const results = response.results.filter(r => r.graphic.layer === graphicsLayer);
        if (results.length > 0) {
          const { name, lat, lng } = results[0].graphic.attributes;
          setHoveredPoint({ x: event.x, y: event.y, name, lat, lng });
          mapDiv.current.style.cursor = 'pointer';
        } else {
          setHoveredPoint(null);
          mapDiv.current.style.cursor = 'default';
        }
      });
    });

    return () => {
      /* arcgis view must be destroyed on unmount to release webgl context */
      if (viewRef.current) { viewRef.current.destroy(); viewRef.current = null; }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const syncGraphics = useCallback(() => {
    if (!graphicsLayerRef.current) return;
    const layer = graphicsLayerRef.current;
    layer.removeAll();
    layer.addMany(points.map(p => new Graphic({
      geometry: new Point({ longitude: p.lng, latitude: p.lat }),
      symbol: new SimpleMarkerSymbol({
        style: "circle", color: [13, 150, 104],
        outline: { color: [255, 255, 255], width: 2 }, size: "14px"
      }),
      attributes: p
    })));
  }, [points]);

  useEffect(() => { syncGraphics(); }, [syncGraphics]);
  useEffect(() => { if (mapRef.current) mapRef.current.basemap = activeBasemap; }, [activeBasemap]);

  useEffect(() => {
    if (!viewRef.current) return;
    const emirate = EMIRATES.find(e => e.id === activeEmirate);
    if (emirate) viewRef.current.goTo({ target: emirate.center, zoom: 11 }, { duration: 1000 });
  }, [activeEmirate]);

  useEffect(() => {
    if (!viewRef.current || !selectedPoint) return;
    const target = new Point({ longitude: selectedPoint.lng, latitude: selectedPoint.lat });
    viewRef.current.goTo({ target, zoom: 15 }, { duration: 1000 }).then(() => {
      if (!viewRef.current) return;
      const sc = viewRef.current.toScreen(target);
      setHoveredPoint({ x: sc.x, y: sc.y, name: selectedPoint.name, lat: selectedPoint.lat, lng: selectedPoint.lng });
    });
  }, [selectedPoint]);

  return (
    <div className="gp-map-panel">
      <div className="gp-map-top">
        <div className="gp-hint">
          <i className="bi bi-cursor-fill me-1"></i>Click map to drop a pin
        </div>

        <div className="gp-map-controls d-flex gap-3">
          <div>
            <label className="form-label mb-1 text-uppercase" style={{ fontSize: '0.6rem', letterSpacing: '1.5px', color: 'var(--gp-text-muted)' }}>Basemap</label>
            <select className="form-select form-select-sm gp-select" value={activeBasemap} onChange={e => setActiveBasemap(e.target.value)}>
              {BASEMAPS.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label mb-1 text-uppercase" style={{ fontSize: '0.6rem', letterSpacing: '1.5px', color: 'var(--gp-text-muted)' }}>Region</label>
            <select className="form-select form-select-sm gp-select" value={activeEmirate} onChange={e => setActiveEmirate(e.target.value)}>
              {EMIRATES.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label mb-1 text-uppercase" style={{ fontSize: '0.6rem', letterSpacing: '1.5px', color: 'var(--gp-text-muted)' }}>Restriction</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text border-0" style={{ background: 'var(--gp-elevated)', color: 'var(--gp-accent)', fontSize: '0.7rem' }}>
                <i className="bi bi-arrows-expand"></i>
              </span>
              <input
                type="number" min="0" step="1"
                className="form-control form-control-sm gp-input"
                value={minDistance}
                onChange={e => setMinDistance(e.target.value)}
                placeholder="m"
                style={{ width: 60 }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="gp-map-container" ref={mapDiv}></div>

      <div className="gp-coords-bar">
        <small style={{ color: 'var(--gp-accent)', letterSpacing: '0.8px', fontSize: '0.7rem', fontWeight: 500 }}>
          {clickedCoords
            ? `LAST CLICK: ${clickedCoords.lat.toFixed(5)}°N, ${clickedCoords.lng.toFixed(5)}°E`
            : 'WAITING FOR COORDINATE INPUT...'}
        </small>
      </div>

      {hoveredPoint && (
        <div className="gp-tooltip" style={{ left: hoveredPoint.x + 15, top: hoveredPoint.y + 15 }}>
          <div className="fw-bold" style={{ fontSize: '0.78rem', color: 'var(--gp-text)' }}>{hoveredPoint.name}</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--gp-accent)' }}>
            {hoveredPoint.lat.toFixed(4)}°N, {hoveredPoint.lng.toFixed(4)}°E
          </div>
        </div>
      )}
    </div>
  );
});

export default MapView;
