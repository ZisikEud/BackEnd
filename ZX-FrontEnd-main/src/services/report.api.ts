import { Content } from '@tiptap/react';

import { noteApi, libraryApi, NoteType } from '@/lib/api';

export type ReportType = {
  _id: string;
  id: number;
  userId?: string;
  isbn13: string;
  libraryBookId: number;
  title: string;
  content: Content;
  noteType: NoteType;
  createdAt: string;
  updatedAt: string;
};

// ISBN으로 라이브러리 책 ID 찾기
async function findLibraryBookIdByIsbn(isbn13: string): Promise<number | null> {
  try {
    const libraryBooks = await libraryApi.getBooks();
    const book = libraryBooks.content.find(
      (book) => book.bookIsbn === isbn13
    );
    return book ? book.id : null;
  } catch (_error) {
    console.error('Failed to find library book:', _error);
    return null;
  }
}

export async function getBookReport({ isbn13 }: { isbn13: string }): Promise<ReportType | null> {
  try {
    const libraryBookId = await findLibraryBookIdByIsbn(isbn13);
    if (!libraryBookId) {
      console.error('Book not found in library');
      return null;
    }

    const note = await noteApi.getNote(libraryBookId);

    // Parse content if it's a string
    let parsedContent: Content;
    try {
      parsedContent = typeof note.content === 'string'
        ? JSON.parse(note.content)
        : note.content;
    } catch {
      // If parsing fails, wrap content in a paragraph
      parsedContent = {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: note.content }] }]
      };
    }

    return {
      _id: note.id.toString(),
      id: note.id,
      isbn13: isbn13,
      libraryBookId: libraryBookId,
      title: '', // Backend doesn't have title field
      content: parsedContent,
      noteType: note.noteType,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    };
  } catch (error) {
    // Note might not exist yet
    console.log('No existing note found');
    return null;
  }
}

export async function postBookReport({
  isbn13,
  title,
  content,
}: {
  isbn13: string;
  title: string;
  content: Content;
}): Promise<ReportType | null> {
  try {
    const libraryBookId = await findLibraryBookIdByIsbn(isbn13);
    if (!libraryBookId) {
      throw new Error('Book not found in library');
    }

    // Serialize content to string
    const contentString = JSON.stringify(content);

    const note = await noteApi.createNote(libraryBookId, 'FREE', contentString);

    return {
      _id: note.id.toString(),
      id: note.id,
      isbn13: isbn13,
      libraryBookId: libraryBookId,
      title: title,
      content: content,
      noteType: note.noteType,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    };
  } catch (error) {
    console.error('Failed to create book report:', error);
    throw error;
  }
}

export async function updateBookReport({
  _id,
  title,
  content,
  libraryBookId,
}: {
  _id: string;
  title: string;
  content: Content;
  libraryBookId?: number;
}): Promise<ReportType | null> {
  try {
    // If libraryBookId not provided, we need to find it
    let bookId = libraryBookId;
    if (!bookId) {
      // Get all library books and find the one with matching note id
      const libraryBooks = await libraryApi.getBooks();
      for (const book of libraryBooks.content) {
        try {
          const note = await noteApi.getNote(book.id);
          if (note.id.toString() === _id) {
            bookId = book.id;
            break;
          }
        } catch {
          // Note doesn't exist for this book
        }
      }
    }

    if (!bookId) {
      throw new Error('Library book not found');
    }

    // Serialize content to string
    const contentString = JSON.stringify(content);

    const note = await noteApi.updateNote(bookId, { content: contentString });

    return {
      _id: note.id.toString(),
      id: note.id,
      isbn13: '',
      libraryBookId: bookId,
      title: title,
      content: content,
      noteType: note.noteType,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    };
  } catch (error) {
    console.error('Failed to update book report:', error);
    throw error;
  }
}

export async function deleteBookReport({ isbn13 }: { isbn13: string }) {
  // Backend doesn't have a delete endpoint for notes
  console.warn('Delete note not supported');
  throw new Error('Delete note not supported');
}
