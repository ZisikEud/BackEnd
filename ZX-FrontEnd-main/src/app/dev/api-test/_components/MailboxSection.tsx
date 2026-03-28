'use client';

import { useState } from 'react';

import { mailboxApi } from '@/lib/api';

import { ApiGroup, Input, Section, TextArea } from './ApiGroup';

export function MailboxSection() {
  const [noticesPage, setNoticesPage] = useState('0');
  const [noticesSize, setNoticesSize] = useState('10');

  const [mailPage, setMailPage] = useState('0');
  const [mailSize, setMailSize] = useState('10');

  const [readMailId, setReadMailId] = useState('');

  const [feedbackSubject, setFeedbackSubject] = useState('');
  const [feedbackContent, setFeedbackContent] = useState('');

  return (
    <Section title="7. 우편함 API">
      <ApiGroup
        method="GET"
        endpoint="/api/mailbox/notices"
        description="공지 목록"
        onSubmit={() =>
          mailboxApi.getNotices(Number(noticesPage), Number(noticesSize))
        }
      >
        <Input value={noticesPage} onChange={setNoticesPage} placeholder="page" />
        <Input value={noticesSize} onChange={setNoticesSize} placeholder="size" />
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/mailbox/mail"
        description="개인 우편 목록"
        onSubmit={() =>
          mailboxApi.getPersonalMail(Number(mailPage), Number(mailSize))
        }
      >
        <Input value={mailPage} onChange={setMailPage} placeholder="page" />
        <Input value={mailSize} onChange={setMailSize} placeholder="size" />
      </ApiGroup>

      <ApiGroup
        method="PATCH"
        endpoint="/api/mailbox/{id}/read"
        description="읽음 처리"
        onSubmit={() => mailboxApi.markAsRead(Number(readMailId))}
      >
        <Input value={readMailId} onChange={setReadMailId} placeholder="Mail ID" />
      </ApiGroup>

      <ApiGroup
        method="POST"
        endpoint="/api/mailbox/feedback"
        description="피드백 보내기"
        onSubmit={() => mailboxApi.sendFeedback(feedbackSubject, feedbackContent)}
      >
        <Input
          value={feedbackSubject}
          onChange={setFeedbackSubject}
          placeholder="제목"
        />
        <div className="w-full">
          <TextArea
            value={feedbackContent}
            onChange={setFeedbackContent}
            placeholder="피드백 내용"
          />
        </div>
      </ApiGroup>
    </Section>
  );
}
