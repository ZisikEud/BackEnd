package org.zisik.edu.exception;

public class BookmarkNotFound extends ZisikException {

    private static final String MESSAGE = "존재하지 않는 책갈피입니다.";

    public BookmarkNotFound() {
        super(MESSAGE);
    }

    @Override
    public int statusCode() {
        return 404;
    }
}
