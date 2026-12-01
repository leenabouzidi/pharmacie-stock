package ma.mouloudia.stock;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class MouvementStock {
    public enum Type { ENTREE, SORTIE }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String medicamentNom;
    @Enumerated(EnumType.STRING) private Type type;
    private int quantite;
    private String motif;
    private String utilisateur;
    private LocalDateTime dateMouvement = LocalDateTime.now();

    public MouvementStock() {}
    public MouvementStock(String medicamentNom, Type type, int quantite, String motif, String utilisateur) {
        this.medicamentNom = medicamentNom; this.type = type; this.quantite = quantite;
        this.motif = motif; this.utilisateur = utilisateur;
    }

    public Long getId() { return id; }
    public String getMedicamentNom() { return medicamentNom; }
    public Type getType() { return type; }
    public int getQuantite() { return quantite; }
    public String getMotif() { return motif; }
    public String getUtilisateur() { return utilisateur; }
    public LocalDateTime getDateMouvement() { return dateMouvement; }
}
