'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Inbox, Mail, MessageSquare, Send, Trash2, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import PageContainer from '@/components/PageContainer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mailboxApi, Mail as MailType, PageResponse, MailboxSummary } from '@/lib/api';

type TabType = 'notices' | 'mail' | 'feedback';

export default function MailboxPage() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabType) || 'notices';

  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [feedbackSubject, setFeedbackSubject] = useState('');
  const [feedbackContent, setFeedbackContent] = useState('');
  const [selectedMail, setSelectedMail] = useState<MailType | null>(null);

  const queryClient = useQueryClient();

  // 우편함 요약 (읽지 않은 개수 등)
  const { data: summary } = useQuery<MailboxSummary>({
    queryKey: ['mailbox', 'summary'],
    queryFn: () => mailboxApi.getSummary(),
  });

  // 공지 목록
  const { data: notices, isLoading: noticesLoading } = useQuery<PageResponse<MailType>>({
    queryKey: ['mailbox', 'notices'],
    queryFn: () => mailboxApi.getNotices(0, 20),
    enabled: activeTab === 'notices',
  });

  // 개인 우편 목록
  const { data: personalMail, isLoading: mailLoading } = useQuery<PageResponse<MailType>>({
    queryKey: ['mailbox', 'mail'],
    queryFn: () => mailboxApi.getPersonalMail(0, 20),
    enabled: activeTab === 'mail',
  });

  // 읽음 처리
  const { mutate: markAsRead } = useMutation({
    mutationFn: (id: number) => mailboxApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mailbox'] });
    },
  });

  // 우편 삭제
  const { mutate: deleteMail } = useMutation({
    mutationFn: (id: number) => mailboxApi.deleteMail(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mailbox'] });
      setSelectedMail(null);
    },
    onError: () => {
      alert('우편 삭제에 실패했습니다.');
    },
  });

  // 피드백 전송
  const { mutate: sendFeedback, isPending: isSending } = useMutation({
    mutationFn: () => mailboxApi.sendFeedback(feedbackSubject, feedbackContent),
    onSuccess: () => {
      alert('피드백이 전송되었습니다. 감사합니다!');
      setFeedbackSubject('');
      setFeedbackContent('');
    },
    onError: () => {
      alert('피드백 전송에 실패했습니다.');
    },
  });

  const handleSendFeedback = () => {
    if (!feedbackSubject.trim() || !feedbackContent.trim()) {
      alert('제목과 내용을 모두 입력해주세요.');
      return;
    }
    sendFeedback();
  };

  const tabs = [
    { id: 'notices' as TabType, label: '공지사항', icon: Bell, count: summary?.unreadNoticeCount },
    { id: 'mail' as TabType, label: '개인 우편', icon: Mail, count: summary?.unreadMailCount },
    { id: 'feedback' as TabType, label: '피드백 보내기', icon: MessageSquare },
  ];

  const handleMailClick = (mail: MailType) => {
    if (!mail.isRead) {
      markAsRead(mail.id);
    }
    setSelectedMail(mail);
  };

  const handleDeleteMail = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (confirm('이 우편을 삭제하시겠습니까?')) {
      deleteMail(id);
    }
  };

  const renderMailList = (mails: MailType[] | undefined, isLoading: boolean, allowDelete = false) => {
    if (isLoading) {
      return <div className="flex h-40 items-center justify-center">로딩 중...</div>;
    }

    if (!mails || mails.length === 0) {
      return (
        <div className="flex h-40 flex-col items-center justify-center text-muted-foreground">
          <Inbox className="mb-2 h-8 w-8" />
          <span>우편함이 비어있습니다</span>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-2">
        {mails.map((mail) => (
          <div
            key={mail.id}
            className={`cursor-pointer rounded-lg border p-4 transition-colors hover:bg-muted ${
              !mail.isRead ? 'border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-950' : ''
            }`}
            onClick={() => handleMailClick(mail)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  {!mail.isRead && (
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                  )}
                  <h3 className="font-medium">{mail.title}</h3>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {mail.content}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {new Date(mail.createdAt).toLocaleDateString()}
                </span>
                {allowDelete && (
                  <button
                    onClick={(e) => handleDeleteMail(e, mail.id)}
                    className="rounded p-1 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <PageContainer as="main" className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold">우편함</h1>

      {/* 탭 */}
      <div className="flex gap-2 border-b pb-2">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'default' : 'ghost'}
            onClick={() => setActiveTab(tab.id)}
            className="relative flex items-center gap-2"
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                {tab.count > 99 ? '99+' : tab.count}
              </span>
            )}
          </Button>
        ))}
      </div>

      {/* 컨텐츠 */}
      {activeTab === 'notices' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              공지사항
            </CardTitle>
          </CardHeader>
          <CardContent>
            {renderMailList(notices?.content, noticesLoading)}
          </CardContent>
        </Card>
      )}

      {activeTab === 'mail' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              개인 우편
            </CardTitle>
          </CardHeader>
          <CardContent>
            {renderMailList(personalMail?.content, mailLoading, true)}
          </CardContent>
        </Card>
      )}

      {activeTab === 'feedback' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              피드백 보내기
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <p className="text-sm text-muted-foreground">
                DOKHU 서비스 개선을 위한 의견을 보내주세요.
                버그 신고, 기능 제안, 일반적인 피드백 모두 환영합니다.
              </p>
              <input
                type="text"
                value={feedbackSubject}
                onChange={(e) => setFeedbackSubject(e.target.value)}
                placeholder="제목을 입력해주세요"
                className="w-full rounded-md border bg-background px-4 py-2"
              />
              <textarea
                value={feedbackContent}
                onChange={(e) => setFeedbackContent(e.target.value)}
                placeholder="피드백 내용을 입력해주세요"
                className="h-40 w-full resize-none rounded-md border bg-background px-4 py-2"
              />
              <Button
                onClick={handleSendFeedback}
                disabled={isSending}
                className="self-end"
              >
                <Send className="mr-2 h-4 w-4" />
                {isSending ? '전송 중...' : '피드백 보내기'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 우편 상세 모달 */}
      {selectedMail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle>{selectedMail.title}</CardTitle>
                <button
                  onClick={() => setSelectedMail(null)}
                  className="rounded p-1 hover:bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-sm text-muted-foreground">
                {new Date(selectedMail.createdAt).toLocaleString()}
              </p>
            </CardHeader>
            <CardContent>
              <div className="whitespace-pre-wrap text-sm">
                {selectedMail.content}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </PageContainer>
  );
}
