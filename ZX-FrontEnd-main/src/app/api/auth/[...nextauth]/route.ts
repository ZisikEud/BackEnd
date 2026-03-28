// next-auth API는 더 이상 사용하지 않음 - 백엔드 세션 사용

export async function GET() {
  return new Response(JSON.stringify({ message: 'Use backend auth API' }), {
    status: 501,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST() {
  return new Response(JSON.stringify({ message: 'Use backend auth API' }), {
    status: 501,
    headers: { 'Content-Type': 'application/json' },
  });
}
