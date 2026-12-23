package ai.gurulearner.identity;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudentService implements UserDetailsService {
    private final StudentRepository repository;
    private final PasswordEncoder passwords;

    StudentService(StudentRepository repository, PasswordEncoder passwords) {
        this.repository = repository;
        this.passwords = passwords;
    }

    static String normalizeEmail(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        var account = repository.findByEmail(normalizeEmail(username))
            .orElseThrow(() -> new UsernameNotFoundException("Invalid credentials"));
        return User.withUsername(account.email())
            .password(account.passwordHash()).roles(account.role()).build();
    }

    @Transactional
    public void register(RegisterRequest request) {
        String name = request.displayName().strip();
        if (name.length() < 2 || request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Use a name of at least 2 characters and password of 12–72 UTF-8 bytes.");
        }
        var account = new StudentAccount(UUID.randomUUID(), normalizeEmail(request.email()),
            passwords.encode(request.password()), name, request.language(), "STUDENT");
        try {
            repository.insert(account);
        } catch (DuplicateKeyException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Unable to create account with these details.");
        }
    }

    public StudentProfile profile(String email) {
        return repository.findByEmail(email).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED)).profile();
    }

    @Transactional
    public StudentProfile update(String email, ProfileRequest request) {
        String name = request.displayName().strip();
        if (name.length() < 2) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name must contain at least 2 characters.");
        }
        repository.updateProfile(email, name, request.language());
        return profile(email);
    }
}
