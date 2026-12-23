import Link from 'next/link';
export function Brand() {
  return <Link href="/" className="brand" aria-label="GuruLearner home"><i aria-hidden="true">g.</i><span>guru<span className="brand-accent">learner</span></span></Link>;
}
