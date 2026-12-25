import { useCallback, useEffect, useState } from 'react';
import { listChallenges } from '../services/challenges';

export function useChallenges() {
  const [state, setState] = useState({ challenges: [], loading: true, error: '' });
  const reload = useCallback(() => listChallenges()
    .then((challenges) => setState({ challenges, loading: false, error: '' }))
    .catch((e) => setState({ challenges: [], loading: false, error: e.message })), []);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}
