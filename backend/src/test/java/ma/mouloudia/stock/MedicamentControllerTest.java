package ma.mouloudia.stock;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class MedicamentControllerTest {
    @Autowired MockMvc mvc;

    private String creer(String json) throws Exception {
        String res = mvc.perform(post("/api/medicaments").contentType(MediaType.APPLICATION_JSON).content(json))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return res.replaceAll(".*\"id\":(\\d+).*", "$1");
    }

    @Test
    void refuseLesRequetesSansIdentifiants() throws Exception {
        mvc.perform(get("/api/medicaments")).andExpect(status().isUnauthorized());
    }

    @Test @WithMockUser(username = "pharmacien")
    void creerPuisListerUnMedicament() throws Exception {
        creer("{\"nom\":\"Doliprane 1000\",\"quantite\":20,\"seuilAlerte\":5,\"prixUnitaire\":12.5}");
        mvc.perform(get("/api/medicaments").param("recherche", "doli"))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$[0].nom").value("Doliprane 1000"));
    }

    @Test @WithMockUser(username = "pharmacien")
    void refuseUnNomVide() throws Exception {
        mvc.perform(post("/api/medicaments").contentType(MediaType.APPLICATION_JSON)
                .content("{\"nom\":\"\",\"quantite\":1}"))
           .andExpect(status().isBadRequest());
    }

    @Test @WithMockUser(username = "pharmacien")
    void refuseUneSortieSuperieureAuStock() throws Exception {
        String id = creer("{\"nom\":\"Amoxicilline\",\"quantite\":2,\"seuilAlerte\":1}");
        mvc.perform(patch("/api/medicaments/" + id + "/stock").param("delta", "-5"))
           .andExpect(status().isBadRequest());
    }

    @Test @WithMockUser(username = "pharmacien")
    void historiseLesMouvementsDeStock() throws Exception {
        String id = creer("{\"nom\":\"Ventoline\",\"quantite\":10,\"seuilAlerte\":2}");
        mvc.perform(patch("/api/medicaments/" + id + "/stock").param("delta", "-3")).andExpect(status().isOk());
        mvc.perform(get("/api/mouvements"))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$[0].medicamentNom").value("Ventoline"))
           .andExpect(jsonPath("$[0].type").value("SORTIE"))
           .andExpect(jsonPath("$[0].quantite").value(3))
           .andExpect(jsonPath("$[0].utilisateur").value("pharmacien"));
    }
}
