import { LibraryType } from '@/services/library.api';
import { BookSearchResponse } from '@/types/aladin.type';

import Book from './Book';

type NavigationType = 'detail' | 'flow';

interface Props {
  books?: BookSearchResponse[] | LibraryType;
  navigateTo?: NavigationType;
}

export default function BookCase({ books, navigateTo = 'detail' }: Props) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
      {books?.map((book, index) => (
        <Book
          key={`${book.isbn13 || index}-${book.title}-${index}`}
          book={book}
          navigateTo={navigateTo}
        />
      ))}
    </div>
  );
}
