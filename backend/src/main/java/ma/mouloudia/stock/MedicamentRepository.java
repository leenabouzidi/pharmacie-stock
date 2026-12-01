package ma.mouloudia.stock;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MedicamentRepository extends JpaRepository<Medicament, Long> {
    List<Medicament> findByNomContainingIgnoreCaseOrderByNom(String nom);

    @Query("select m from Medicament m where m.quantite <= m.seuilAlerte or m.dateExpiration <= :limite order by m.nom")
    List<Medicament> findAlertes(@Param("limite") LocalDate limite);
}
