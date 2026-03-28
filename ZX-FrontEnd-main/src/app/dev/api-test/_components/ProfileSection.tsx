'use client';

import { useState } from 'react';

import { profileApi } from '@/lib/api';

import { ApiGroup, Input, Section } from './ApiGroup';

export function ProfileSection() {
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState('');

  return (
    <Section title="8. 프로필 API">
      <ApiGroup
        method="GET"
        endpoint="/api/profile"
        description="프로필 조회"
        onSubmit={() => profileApi.get()}
      >
        <span className="text-sm text-gray-500">파라미터 없음</span>
      </ApiGroup>

      <ApiGroup
        method="PATCH"
        endpoint="/api/profile"
        description="프로필 수정"
        onSubmit={() =>
          profileApi.update({
            nickname: nickname || undefined,
            bio: bio || undefined,
            profileImageUrl: profileImage || undefined,
          })
        }
      >
        <Input value={nickname} onChange={setNickname} placeholder="닉네임" />
        <Input value={bio} onChange={setBio} placeholder="소개" />
        <Input
          value={profileImage}
          onChange={setProfileImage}
          placeholder="프로필 이미지 URL"
        />
      </ApiGroup>
    </Section>
  );
}
