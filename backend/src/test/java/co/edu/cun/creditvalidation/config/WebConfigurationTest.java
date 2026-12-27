package co.edu.cun.creditvalidation.config;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = "app.cors.allowed-origins=http://127.0.0.1:18080")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WebConfigurationTest {
    @Autowired private MockMvc mockMvc;

    @Test
    void allowsTheDocumentedSshTunnelOrigin() throws Exception {
        mockMvc.perform(options("/api/people")
                        .header("Origin", "http://127.0.0.1:18080")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://127.0.0.1:18080"));
    }

    @Test
    void rejectsAnUnapprovedOrigin() throws Exception {
        mockMvc.perform(options("/api/people")
                        .header("Origin", "https://unapproved.example")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "content-type"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }
}
