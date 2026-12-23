'use client';
export default function ErrorPage({reset}:{reset:()=>void}){
  return <main className="error-page"><h1>Something went wrong.</h1><p>We could not load this page. Check whether the backend is running and try again.</p><button onClick={reset} className="primary">Try again</button></main>;
}
