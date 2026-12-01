package ma.mouloudia.stock;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AuthController {
    private final MouvementRepository mouvements;

    public AuthController(MouvementRepository mouvements) { this.mouvements = mouvements; }

    /** Sert à vérifier les identifiants à la connexion. */
    @GetMapping("/auth/me")
    public Map<String, String> moi(Principal principal) {
        return Map.of("utilisateur", principal.getName());
    }

    /** Historique des 200 derniers mouvements de stock. */
    @GetMapping("/mouvements")
    public List<MouvementStock> historique() {
        return mouvements.findTop200ByOrderByDateMouvementDesc();
    }
}
