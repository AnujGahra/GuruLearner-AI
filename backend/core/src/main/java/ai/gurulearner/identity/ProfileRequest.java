package ai.gurulearner.identity;

import jakarta.validation.constraints.*;

public record ProfileRequest(
    @NotBlank @Size(min = 2, max = 80) String displayName,
    @NotNull Language language
) {}
