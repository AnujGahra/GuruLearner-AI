import type {Language, Student} from './types';

async function mutate(path: string, init: RequestInit) {
  const csrf = await fetch('/api/core/auth/csrf', {cache: 'no-store'});
  if (!csrf.ok) throw new Error('Could not connect. Please try again.');
  const {token, headerName} = await csrf.json() as {token: string; headerName: string};
  const headers = new Headers(init.headers);
  headers.set(headerName, token);
  const response = await fetch('/api/core/' + path, {...init, headers, cache: 'no-store'});
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(typeof error.message === 'string' ? error.message : 'Something went wrong. Please try again.');
  }
  return response;
}

export async function login(email: string, password: string) {
  await mutate('auth/login', {
    method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({email, password}),
  });
}

export async function register(input: {email: string; password: string; displayName: string; language: Language}) {
  await mutate('auth/register', {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(input),
  });
}

export async function logout() {
  await mutate('auth/logout', {method: 'POST'});
}

export async function saveProfile(displayName: string, language: Language): Promise<Student> {
  const response = await mutate('me', {
    method: 'PATCH', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({displayName, language}),
  });
  return response.json();
}
