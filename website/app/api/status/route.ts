export const dynamic = 'force-dynamic';
export async function GET(){try{const r=await fetch(`${process.env.BACKEND_URL || 'http://localhost:8080'}/api/v1/status`,{cache:'no-store',signal:AbortSignal.timeout(5000)});return Response.json(await r.json(),{status:r.status});}catch{return Response.json({status:'unavailable'},{status:503});}}
