'use client';

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/ko';
import { ArrowUpRight, BookOpen, Clock, Flame } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import DefaultProfile from '@/../public/default-profile.png';

import { Button } from '@/components/ui/button';
import { homeApi, ProfileCard as ProfileCardData } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

dayjs.locale('ko');
dayjs.extend(relativeTime);

export default function ProfileCard() {
  const { user } = useAuthStore();
  const [profileData, setProfileData] = useState<ProfileCardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileCard = async () => {
      try {
        const data = await homeApi.getProfileCard();
        setProfileData(data);
      } catch (error) {
        console.error('Failed to fetch profile card:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileCard();
  }, []);

  const profileImageSrc = DefaultProfile.src;

  return (
    <div className="bg-background-secondary border-border-primary flex flex-col gap-4 rounded-xs border p-6">
      {/* SECTION - header */}
      <div className="flex items-center justify-between">
        <span className="text-text-neutral-secondary text-xs leading-none">
          프로필
        </span>
        <Link href="/profile">
          <Button
            className="dark:hover:bg-background-primary-hover stroke-icon-neutral-primary rounded-xl"
            variant="ghost"
            size="icon"
          >
            <ArrowUpRight />
          </Button>
        </Link>
      </div>

      {/* SECTION - profile info */}
      <div className="flex items-center gap-4">
        <div className="relative size-20 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <Image
            fill
            className="object-cover"
            src={profileImageSrc}
            alt={`${user?.username || 'User'} Profile Image`}
            sizes="80px"
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="text-text-neutral-primary text-xl font-semibold">
            {profileData?.nickname || user?.username || '-'}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Flame className="h-4 w-4 text-orange-500" />
            <span>
              {profileData?.currentStreak || 0}일 연속
            </span>
          </div>
        </div>
      </div>

      {/* SECTION - stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-background-primary flex items-center gap-3 rounded-lg p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
            <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-text-neutral-tertiary text-xs">완독 권수</span>
            <span className="text-text-neutral-primary text-lg font-semibold">
              {loading ? '-' : profileData?.completedBooks || 0}권
            </span>
          </div>
        </div>
        <div className="bg-background-primary flex items-center gap-3 rounded-lg p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
            <Clock className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-text-neutral-tertiary text-xs">총 집중 시간</span>
            <span className="text-text-neutral-primary text-lg font-semibold">
              {loading ? '-' : profileData?.totalFocusTime || '0분'}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION - action buttons */}
      <div className="flex gap-2">
        <Link href="/books" className="flex-1">
          <Button variant="outline" className="w-full">
            서재로 이동
          </Button>
        </Link>
        <Link href="/mailbox?tab=feedback" className="flex-1">
          <Button variant="outline" className="w-full">
            피드백 보내기
          </Button>
        </Link>
      </div>
    </div>
  );
}
