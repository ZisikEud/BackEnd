import PageContainer from '@/components/PageContainer';
import SearchField from '@/components/SearchField';

import LiteraryCard from './_components/LiteraryCard';
import ProfileCard from './_components/ProfileCard';
import ReadingCard from './_components/ReadingCard';

export default function HomePage() {
  return (
    <PageContainer as="main">
      {/* 검색창 */}
      <div className="flex justify-center pb-6">
        <SearchField placeholder="책 제목, 저자, 장르를 입력해주세요..." />
      </div>

      {/* 카드 그리드 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 왼쪽 컬럼: 프로필 카드 + 문학 카드 */}
        <div className="flex flex-col gap-6">
          <ProfileCard />
          <LiteraryCard />
        </div>

        {/* 오른쪽 컬럼: 읽고 있는 책 카드 */}
        <div className="flex flex-col gap-6">
          <ReadingCard />
        </div>
      </div>
    </PageContainer>
  );
}
