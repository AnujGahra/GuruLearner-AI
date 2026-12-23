package ai.gurulearner.status;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.dao.DataAccessException;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/v1") public class StatusController {
 private final JdbcTemplate jdbc;
 public StatusController(JdbcTemplate jdbc){this.jdbc=jdbc;}
 @GetMapping("/status") public ResponseEntity<Map<String,String>> status(){try{jdbc.queryForObject("SELECT 1",Integer.class);return ResponseEntity.ok(Map.of("status","up","database","up"));}catch(DataAccessException e){return ResponseEntity.status(503).body(Map.of("status","degraded","database","down"));}}
}
