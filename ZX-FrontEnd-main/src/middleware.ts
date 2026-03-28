import { NextResponse } from 'next/server';

// 인증 체크는 클라이언트 사이드에서 처리
// middleware는 필요한 경우에만 사용
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
