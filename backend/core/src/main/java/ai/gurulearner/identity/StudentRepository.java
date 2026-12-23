package ai.gurulearner.identity;

import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class StudentRepository {
    private final JdbcTemplate jdbc;

    StudentRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    Optional<StudentAccount> findByEmail(String email) {
        return jdbc.query("""
                SELECT id, email, password_hash, display_name, language, role
                FROM student_accounts WHERE email = ?
                """, (rs, n) -> new StudentAccount(
                rs.getObject("id", UUID.class), rs.getString("email"),
                rs.getString("password_hash"), rs.getString("display_name"),
                Language.valueOf(rs.getString("language")), rs.getString("role")), email)
            .stream().findFirst();
    }

    void insert(StudentAccount a) {
        jdbc.update("""
                INSERT INTO student_accounts (id, email, password_hash, display_name, language, role)
                VALUES (?, ?, ?, ?, ?, ?)
                """, a.id(), a.email(), a.passwordHash(), a.displayName(),
                a.language().name(), a.role());
    }

    void updateProfile(String email, String name, Language language) {
        jdbc.update("""
                UPDATE student_accounts SET display_name = ?, language = ?, updated_at = CURRENT_TIMESTAMP
                WHERE email = ?
                """, name, language.name(), email);
    }
}
