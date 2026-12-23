package ai.gurulearner.identity;

import java.util.UUID;

public record StudentProfile(UUID id, String email, String displayName, Language language) {}
