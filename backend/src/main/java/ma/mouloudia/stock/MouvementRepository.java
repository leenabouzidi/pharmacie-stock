package ma.mouloudia.stock;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MouvementRepository extends JpaRepository<MouvementStock, Long> {
    List<MouvementStock> findTop200ByOrderByDateMouvementDesc();
}
