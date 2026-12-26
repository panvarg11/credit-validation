package co.edu.cun.creditvalidation.repository;

import co.edu.cun.creditvalidation.entity.CreditApplication;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CreditApplicationRepository extends JpaRepository<CreditApplication, Long> {
    List<CreditApplication> findAllByOrderByCreatedAtDesc();
    boolean existsByPersonId(Long personId);
}
