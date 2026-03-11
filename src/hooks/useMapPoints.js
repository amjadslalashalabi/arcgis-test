import { useState, useCallback } from 'react';

export default function useMapPoints() {
  const [points, setPoints] = useState([]);

  const addPoint = useCallback((name, lat, lng, emirateId) => {
    setPoints(prev => [...prev, { id: crypto.randomUUID(), name, lat, lng, emirateId }]);
  }, []);

  const removePoint = useCallback((id) => {
    setPoints(prev => prev.filter(p => p.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setPoints([]);
  }, []);

  return { points, addPoint, removePoint, clearAll };
}
