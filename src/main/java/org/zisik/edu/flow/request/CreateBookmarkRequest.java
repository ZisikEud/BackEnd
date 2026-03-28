package org.zisik.edu.flow.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CreateBookmarkRequest {

    @NotNull(message = "userLibraryId is required")
    private Long userLibraryId;

    @NotNull(message = "pageNumber is required")
    private Integer pageNumber;

    private String note;
}
