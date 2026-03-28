package org.zisik.edu.library.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CreateTagRequest {

    @NotBlank(message = "Tag name is required")
    private String tagName;

    private String tagColor;
}
