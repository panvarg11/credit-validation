package co.edu.cun.creditvalidation.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import co.edu.cun.creditvalidation.dto.CreateApplicationRequest;
import co.edu.cun.creditvalidation.entity.Person;
import co.edu.cun.creditvalidation.exception.BusinessException;
import co.edu.cun.creditvalidation.repository.CreditApplicationRepository;
import co.edu.cun.creditvalidation.repository.PersonRepository;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {
    @Mock private CreditApplicationRepository applications;
    @Mock private PersonRepository people;

    @Test void translatesDatabaseActiveApplicationConflictToSpanishHttpConflict() {
        Person person = org.mockito.Mockito.mock(Person.class);
        when(people.findById(42L)).thenReturn(Optional.of(person));
        when(applications.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("unique active person"));
        ApplicationService service = new ApplicationService(applications, people);
        CreateApplicationRequest request = new CreateApplicationRequest(42L, BigDecimal.ZERO, BigDecimal.ZERO, 0, BigDecimal.ONE);

        BusinessException error = assertThrows(BusinessException.class, () -> service.create(request));
        assertEquals(HttpStatus.CONFLICT, error.getStatus());
        assertEquals("La persona ya tiene una solicitud activa", error.getMessage());
    }
}
