package ph.saklolo.repository;
import ph.saklolo.model.AssistanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface AssistanceRequestRepository extends JpaRepository<AssistanceRequest,Long> {
    List<AssistanceRequest> findAllByOrderByCreatedAtDesc();
    List<AssistanceRequest> findByResidentUserIdOrderByCreatedAtDesc(Long userId);
}
