// next-auth는 더 이상 사용하지 않음 - 백엔드 세션 사용
// 이 파일은 호환성을 위해 유지

type Session = { user?: { id?: string; name?: string; email?: string } } | null;

export const auth = async (): Promise<Session> => null;
export const signIn = async (..._args: unknown[]) => {};
export const signOut = async (..._args: unknown[]) => {};

// API route handlers
export const GET = async () => new Response('Not implemented', { status: 501 });
export const POST = async () => new Response('Not implemented', { status: 501 });

export const handlers = { GET, POST };
