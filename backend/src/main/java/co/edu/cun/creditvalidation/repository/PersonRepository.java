package co.edu.cun.creditvalidation.repository;

import co.edu.cun.creditvalidation.entity.DocumentType;
import co.edu.cun.creditvalidation.entity.Person;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface PersonRepository extends JpaRepository<Person, Long> {
    boolean existsByDocumentTypeAndDocumentNumber(DocumentType documentType, String documentNumber);
    Optional<Person> findByDocumentTypeAndDocumentNumber(DocumentType documentType, String documentNumber);
    List<Person> findAllByOrderByIdAsc();
    Optional<Person> findById(Long id);
}
