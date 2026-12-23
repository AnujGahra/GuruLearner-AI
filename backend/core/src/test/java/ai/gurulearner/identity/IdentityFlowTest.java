package ai.gurulearner.identity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:identity;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.datasource.driver-class-name=org.h2.Driver"
})
@AutoConfigureMockMvc
class IdentityFlowTest {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder encoder;

    @Test
    void registrationLoginProfileAndLogout() throws Exception {
        String email = "student@example.test";
        String password = "A-long-test-password";
        String registration = """
            {"email":"student@example.test","password":"A-long-test-password",
             "displayName":"Test Student","language":"HINGLISH"}
            """;
        mvc.perform(get("/api/v1/me")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(registration)).andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(registration)).andExpect(status().isCreated());
        mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(registration)).andExpect(status().isConflict());

        String hash = jdbc.queryForObject("SELECT password_hash FROM student_accounts WHERE email = ?",
            String.class, email);
        assertNotEquals(password, hash);
        assertTrue(encoder.matches(password, hash));

        mvc.perform(post("/api/v1/auth/login").with(csrf()).param("email", email)
                .param("password", "wrong")).andExpect(status().isUnauthorized());

        var result = mvc.perform(post("/api/v1/auth/login").with(csrf())
                .param("email", email).param("password", password))
                .andExpect(status().isNoContent()).andReturn();
        var session = (MockHttpSession) result.getRequest().getSession(false);
        assertNotNull(session);
        mvc.perform(get("/api/v1/me").session(session))
            .andExpect(status().isOk()).andExpect(jsonPath("$.language").value("HINGLISH"))
            .andExpect(jsonPath("$.passwordHash").doesNotExist());
        mvc.perform(patch("/api/v1/me").session(session).with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"displayName\":\"Updated Student\",\"language\":\"HINDI\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.displayName").value("Updated Student"));
        mvc.perform(get("/api/v1/me").session(session))
            .andExpect(status().isOk()).andExpect(jsonPath("$.language").value("HINDI"));
        mvc.perform(post("/api/v1/auth/logout").session(session).with(csrf()))
            .andExpect(status().isNoContent());
        assertTrue(session.isInvalid());
        mvc.perform(get("/api/v1/me")).andExpect(status().isUnauthorized());
    }
}
