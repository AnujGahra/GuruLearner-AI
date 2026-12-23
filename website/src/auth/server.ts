import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import type {Student} from './types';

export async function requireStudent(): Promise<Student> {
  const jar = await cookies();
  const id = jar.get('GURUSESSION');
  if (!id) redirect('/login');
  let response: Response;
  try {
    response = await fetch((process.env.BACKEND_URL || 'http://localhost:8080') + '/api/v1/me', {
      headers: {cookie: 'GURUSESSION=' + id.value},
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new Error('Unable to reach the account service.');
  }
  if (response.status === 401 || response.status === 403) redirect('/login');
  if (!response.ok) throw new Error('Unable to load your profile.');
  return response.json();
}
