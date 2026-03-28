'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, LogOut, Save, User } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import DefaultProfile from '@/../public/default-profile.png';

import PageContainer from '@/components/PageContainer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { profileApi, Profile, authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, logout: storeLogout } = useAuthStore();

  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [profileImageUrl, setProfileImageUrl] = useState('');

  // 프로필 조회
  const { data: profile, isLoading } = useQuery<Profile>({
    queryKey: ['profile'],
    queryFn: () => profileApi.get(),
  });

  // 프로필 데이터 로드 시 상태 업데이트
  useEffect(() => {
    if (profile) {
      setNickname(profile.nickname || '');
      setBio(profile.bio || '');
      setProfileImageUrl(profile.profileImageUrl || '');
    }
  }, [profile]);

  // 프로필 수정
  const { mutate: updateProfile, isPending: isUpdating } = useMutation({
    mutationFn: () =>
      profileApi.update({
        nickname: nickname || undefined,
        bio: bio || undefined,
        profileImageUrl: profileImageUrl || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      alert('프로필이 업데이트되었습니다.');
    },
    onError: () => {
      alert('프로필 업데이트에 실패했습니다.');
    },
  });

  // 로그아웃
  const handleLogout = async () => {
    if (!confirm('로그아웃 하시겠습니까?')) return;

    try {
      await authApi.logout();
      storeLogout();
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      // 로그아웃 실패해도 로컬 상태는 정리
      storeLogout();
      router.push('/login');
    }
  };

  const handleSave = () => {
    if (!nickname.trim()) {
      alert('닉네임을 입력해주세요.');
      return;
    }
    updateProfile();
  };

  if (isLoading) {
    return (
      <PageContainer as="main" className="flex items-center justify-center">
        <span>로딩 중...</span>
      </PageContainer>
    );
  }

  return (
    <PageContainer as="main" className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">프로필</h1>
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          로그아웃
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 프로필 이미지 카드 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              프로필 이미지
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <div className="relative h-32 w-32 overflow-hidden rounded-full bg-muted">
              <Image
                fill
                className="object-cover"
                src={profileImageUrl || DefaultProfile.src}
                alt="Profile"
                sizes="128px"
              />
            </div>
            <input
              type="text"
              value={profileImageUrl}
              onChange={(e) => setProfileImageUrl(e.target.value)}
              placeholder="프로필 이미지 URL"
              className="w-full rounded-md border bg-background px-4 py-2"
            />
            <p className="text-xs text-muted-foreground">
              이미지 URL을 입력하세요. (외부 이미지 링크)
            </p>
          </CardContent>
        </Card>

        {/* 계정 정보 카드 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              계정 정보
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">계정 ID</label>
              <input
                type="text"
                value={user?.accountId || ''}
                disabled
                className="w-full rounded-md border bg-muted px-4 py-2 text-muted-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">이메일</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full rounded-md border bg-muted px-4 py-2 text-muted-foreground"
              />
            </div>
          </CardContent>
        </Card>

        {/* 프로필 수정 카드 */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>프로필 수정</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">닉네임</label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임을 입력해주세요"
                className="w-full rounded-md border bg-background px-4 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">소개</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="자기소개를 입력해주세요"
                className="h-24 w-full resize-none rounded-md border bg-background px-4 py-2"
              />
            </div>
            <Button
              onClick={handleSave}
              disabled={isUpdating}
              className="self-end"
            >
              <Save className="mr-2 h-4 w-4" />
              {isUpdating ? '저장 중...' : '저장하기'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
