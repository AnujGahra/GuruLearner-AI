package ai.gurulearner.identity;

import java.util.UUID;

record StudentAccount(UUID id, String email, String passwordHash,
                      String displayName, Language language, String role) {
    StudentProfile profile() {
        return new StudentProfile(id, email, displayName, language);
    }
}
