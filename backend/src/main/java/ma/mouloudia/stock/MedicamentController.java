package ma.mouloudia.stock;

import jakarta.validation.Valid;
import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import ma.mouloudia.stock.MouvementStock.Type;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/medicaments")
public class MedicamentController {
    private final MedicamentRepository repo;
    private final MouvementRepository mouvements;

    public MedicamentController(MedicamentRepository repo, MouvementRepository mouvements) {
        this.repo = repo;
        this.mouvements = mouvements;
    }

    @GetMapping
    public List<Medicament> lister(@RequestParam(defaultValue = "") String recherche) {
        return repo.findByNomContainingIgnoreCaseOrderByNom(recherche);
    }

    /** Stock bas ou expiration dans les 30 jours. */
    @GetMapping("/alertes")
    public List<Medicament> alertes() {
        return repo.findAlertes(LocalDate.now().plusDays(30));
    }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Medicament creer(@Valid @RequestBody Medicament m, Principal user) {
        Medicament cree = repo.save(m);
        enregistrer(cree.getNom(), cree.getQuantite(), "Stock initial", user);
        return cree;
    }

    @PutMapping("/{id}")
    public Medicament modifier(@PathVariable Long id, @Valid @RequestBody Medicament m, Principal user) {
        Medicament existant = trouver(id);
        int ecart = m.getQuantite() - existant.getQuantite();
        existant.setNom(m.getNom());
        existant.setCategorie(m.getCategorie());
        existant.setQuantite(m.getQuantite());
        existant.setSeuilAlerte(m.getSeuilAlerte());
        existant.setPrixUnitaire(m.getPrixUnitaire());
        existant.setDateExpiration(m.getDateExpiration());
        Medicament sauve = repo.save(existant);
        enregistrer(sauve.getNom(), ecart, "Correction de la fiche", user);
        return sauve;
    }

    /** Entrée (delta > 0) ou sortie (delta < 0) de stock. */
    @PatchMapping("/{id}/stock")
    public Medicament ajusterStock(@PathVariable Long id, @RequestParam int delta, Principal user) {
        Medicament m = trouver(id);
        if (m.getQuantite() + delta < 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Stock insuffisant");
        m.setQuantite(m.getQuantite() + delta);
        Medicament sauve = repo.save(m);
        enregistrer(sauve.getNom(), delta, delta > 0 ? "Réception" : "Vente ou sortie", user);
        return sauve;
    }

    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id, Principal user) {
        Medicament m = trouver(id);
        enregistrer(m.getNom(), -m.getQuantite(), "Suppression de la fiche", user);
        repo.delete(m);
    }

    private void enregistrer(String nom, int delta, String motif, Principal user) {
        if (delta == 0) return;
        mouvements.save(new MouvementStock(nom, delta > 0 ? Type.ENTREE : Type.SORTIE,
            Math.abs(delta), motif, user.getName()));
    }

    private Medicament trouver(Long id) {
        return repo.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Médicament introuvable"));
    }
}
