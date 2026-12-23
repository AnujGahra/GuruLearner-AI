package ai.gurulearner.status;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.dao.DataAccessResourceFailureException;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;
class StatusControllerTest {@Test void healthy(){var jdbc=mock(JdbcTemplate.class);when(jdbc.queryForObject("SELECT 1",Integer.class)).thenReturn(1);assertEquals(200,new StatusController(jdbc).status().getStatusCode().value());}@Test void unavailable(){var jdbc=mock(JdbcTemplate.class);when(jdbc.queryForObject("SELECT 1",Integer.class)).thenThrow(new DataAccessResourceFailureException("down"));assertEquals(503,new StatusController(jdbc).status().getStatusCode().value());}}
