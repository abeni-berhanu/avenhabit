import { useEffect, useState } from 'react';
import { listMySubmissions } from '../services/submissions';
import { useAuth } from './useAuth';

export function useMySubmissions() {
  const { session } = useAuth();
  const [rows, setRows] = useState([]);
  useEffect(() => { listMySubmissions(session.user.id).then(setRows).catch(console.error); }, [session.user.id]);
  return rows;
}
