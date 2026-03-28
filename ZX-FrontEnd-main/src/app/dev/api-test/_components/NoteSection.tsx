'use client';

import { useState } from 'react';

import { noteApi, NoteType } from '@/lib/api';

import { ApiGroup, Input, Section, Select, TextArea } from './ApiGroup';

const NOTE_TYPE_OPTIONS = [
  { value: 'FREE', label: 'FREE' },
  { value: 'TEMPLATE', label: 'TEMPLATE' },
];

export function NoteSection() {
  const [getNoteId, setGetNoteId] = useState('');

  const [createNoteId, setCreateNoteId] = useState('');
  const [createNoteType, setCreateNoteType] = useState('FREE');
  const [createNoteContent, setCreateNoteContent] = useState('');

  const [updateNoteId, setUpdateNoteId] = useState('');
  const [updateNoteType, setUpdateNoteType] = useState('');
  const [updateNoteContent, setUpdateNoteContent] = useState('');

  return (
    <Section title="4. 독서 노트 API">
      <ApiGroup
        method="GET"
        endpoint="/api/library/books/{id}/note"
        description="독서 노트 조회"
        onSubmit={() => noteApi.getNote(Number(getNoteId))}
      >
        <Input
          value={getNoteId}
          onChange={setGetNoteId}
          placeholder="Library Book ID"
        />
      </ApiGroup>

      <ApiGroup
        method="POST"
        endpoint="/api/library/books/{id}/note"
        description="독서 노트 생성"
        onSubmit={() =>
          noteApi.createNote(
            Number(createNoteId),
            createNoteType as NoteType,
            createNoteContent,
          )
        }
      >
        <Input
          value={createNoteId}
          onChange={setCreateNoteId}
          placeholder="Library Book ID"
        />
        <Select
          value={createNoteType}
          onChange={setCreateNoteType}
          options={NOTE_TYPE_OPTIONS}
        />
        <div className="w-full">
          <TextArea
            value={createNoteContent}
            onChange={setCreateNoteContent}
            placeholder="노트 내용"
          />
        </div>
      </ApiGroup>

      <ApiGroup
        method="PATCH"
        endpoint="/api/library/books/{id}/note"
        description="독서 노트 수정"
        onSubmit={() =>
          noteApi.updateNote(Number(updateNoteId), {
            noteType: updateNoteType as NoteType || undefined,
            content: updateNoteContent || undefined,
          })
        }
      >
        <Input
          value={updateNoteId}
          onChange={setUpdateNoteId}
          placeholder="Library Book ID"
        />
        <Select
          value={updateNoteType}
          onChange={setUpdateNoteType}
          options={NOTE_TYPE_OPTIONS}
          placeholder="타입 선택"
        />
        <div className="w-full">
          <TextArea
            value={updateNoteContent}
            onChange={setUpdateNoteContent}
            placeholder="수정할 노트 내용"
          />
        </div>
      </ApiGroup>
    </Section>
  );
}
