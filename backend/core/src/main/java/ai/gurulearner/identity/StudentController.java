package ai.gurulearner.identity;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.Map;
import org.springframework.http.*;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
class StudentController {
    private final StudentService students;

    StudentController(StudentService students) {
        this.students = students;
    }

    @GetMapping("/auth/csrf")
    Map<String, String> csrf(CsrfToken token) {
        return Map.of("token", token.getToken(), "headerName", token.getHeaderName());
    }

    @PostMapping("/auth/register")
    ResponseEntity<Void> register(@Valid @RequestBody RegisterRequest request) {
        students.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/me")
    StudentProfile profile(Principal principal) {
        return students.profile(principal.getName());
    }

    @PatchMapping("/me")
    StudentProfile update(Principal principal, @Valid @RequestBody ProfileRequest request) {
        return students.update(principal.getName(), request);
    }
}
