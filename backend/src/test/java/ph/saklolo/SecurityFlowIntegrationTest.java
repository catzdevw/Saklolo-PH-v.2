package ph.saklolo;

import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:saklolotest;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "saklolo.demo.seed=false",
    "saklolo.admin.email=admin@demo.local",
    "saklolo.admin.password=SecureDemoPass2026!",
    "saklolo.jwt.secret=some-long-local-test-secret-at-least-32-bytes"
})
class SecurityFlowIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    private String register(String name,String email) throws Exception {
        String response=mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
            .content("{\"fullName\":\""+name+"\",\"email\":\""+email+"\",\"password\":\"someStrongPassword123\"}"))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return mapper.readTree(response).get("token").asText();
    }
    private String adminToken() throws Exception {
        String response=mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"admin@demo.local\",\"password\":\"SecureDemoPass2026!\"}"))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return mapper.readTree(response).get("token").asText();
    }
    @Test void residentAdminWorkflowAndOwnership() throws Exception {
        mvc.perform(get("/api/requests")).andExpect(status().isUnauthorized());
        String resident1=register("Demo Resident One","resident1@demo.local");
        String resident2=register("Demo Resident Two","resident2@demo.local");
        String admin=adminToken();
        String body="{\"barangay\":\"Sample Barangay\",\"contactNumber\":\"09123456789\",\"category\":\"Water\",\"description\":\"Need safe drinking water\",\"householdSize\":4}";
        String created=mvc.perform(post("/api/requests").header("Authorization","Bearer "+resident1)
                .contentType(MediaType.APPLICATION_JSON).content(body))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.residentName").value("Demo Resident One"))
            .andExpect(jsonPath("$.status").value("PENDING"))
            .andReturn().getResponse().getContentAsString();
        long id=mapper.readTree(created).get("id").asLong();
        mvc.perform(get("/api/requests").header("Authorization","Bearer "+resident2))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(patch("/api/requests/"+id+"/status").header("Authorization","Bearer "+resident1)
            .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"RESOLVED\"}"))
            .andExpect(status().isForbidden());
        mvc.perform(get("/api/stats").header("Authorization","Bearer "+resident1))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/inventory").header("Authorization","Bearer "+resident1)
            .contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Water\",\"unit\":\"bottles\",\"quantity\":1,\"minimumStock\":2}"))
            .andExpect(status().isForbidden());
        mvc.perform(patch("/api/requests/"+id+"/status").header("Authorization","Bearer "+admin)
            .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"IN_PROGRESS\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("IN_PROGRESS"));
        mvc.perform(get("/api/requests").header("Authorization","Bearer "+resident1))
            .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(id))
            .andExpect(jsonPath("$[0].status").value("IN_PROGRESS"));
    }
    @Test void registrationDoesNotAllowRoleElevation() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
            .content("{\"fullName\":\"Escalator\",\"email\":\"roles@demo.local\",\"password\":\"passwordStrong123\",\"role\":\"ADMIN\"}"))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.user.role").value("RESIDENT"));
    }
}
