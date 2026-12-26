import { useEffect, useState } from 'react';
import { catalogsApi } from '../services/api';

export function useCatalogs() {
  const [catalogs, setCatalogs] = useState({ documentTypes: [], maritalStatuses: [], departments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      catalogsApi.documentTypes({ signal: controller.signal }),
      catalogsApi.maritalStatuses({ signal: controller.signal }),
      catalogsApi.departments({ signal: controller.signal }),
    ]).then(([documentTypes, maritalStatuses, departments]) => {
      setCatalogs({ documentTypes, maritalStatuses, departments });
      setError('');
    }).catch((failure) => {
      if (failure.name !== 'AbortError') setError(failure.message || 'No fue posible cargar los catálogos.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [attempt]);

  return { ...catalogs, loading, error, retry: () => { setLoading(true); setAttempt((value) => value + 1); } };
}

export function useMunicipalities(departmentCode) {
  const [municipalities, setMunicipalities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!departmentCode) {
      setMunicipalities([]);
      setLoading(false);
      setError('');
      return undefined;
    }
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setMunicipalities([]);
    catalogsApi.municipalities(departmentCode, { signal: controller.signal })
      .then(setMunicipalities)
      .catch((failure) => {
        if (failure.name !== 'AbortError') {
          setError(failure.message || 'No fue posible consultar los municipios.');
          setMunicipalities([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [departmentCode, attempt]);

  return { municipalities, loading, error, retry: () => setAttempt((value) => value + 1) };
}
