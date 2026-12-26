package co.edu.cun.creditvalidation.repository;

import static org.junit.jupiter.api.Assertions.assertThrows;

import co.edu.cun.creditvalidation.entity.CreditApplication;
import co.edu.cun.creditvalidation.entity.Department;
import co.edu.cun.creditvalidation.entity.DocumentType;
import co.edu.cun.creditvalidation.entity.MaritalStatus;
import co.edu.cun.creditvalidation.entity.Municipality;
import co.edu.cun.creditvalidation.entity.Person;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;

@DataJpaTest
class ActiveApplicationConstraintTest {
    @Autowired private DepartmentRepository departments;
    @Autowired private MunicipalityRepository municipalities;
    @Autowired private PersonRepository people;
    @Autowired private CreditApplicationRepository applications;
    @Autowired private JdbcTemplate jdbcTemplate;

    @Test void databaseRejectsSecondActiveApplicationForSamePerson() {
        Department department = departments.saveAndFlush(new Department("11", "Bogotá, D.C."));
        Municipality municipality = municipalities.saveAndFlush(new Municipality("11001", "Bogotá, D.C.", department));
        Person person = people.saveAndFlush(new Person(DocumentType.CC, "12345678", "Ana", "Prueba", LocalDate.of(1990, 1, 1),
                "Calle 10 # 2-30", department, municipality, MaritalStatus.SINGLE, null));
        applications.saveAndFlush(application(person));
        assertThrows(DataIntegrityViolationException.class, () -> applications.saveAndFlush(application(person)));
    }

    @Test void databaseRejectsActiveApplicationWithoutMatchingActivePersonId() {
        Department department = departments.saveAndFlush(new Department("11", "Bogotá, D.C."));
        Municipality municipality = municipalities.saveAndFlush(new Municipality("11001", "Bogotá, D.C.", department));
        Person person = people.saveAndFlush(new Person(DocumentType.CC, "87654321", "Ana", "Prueba", LocalDate.of(1990, 1, 1),
                "Calle 10 # 2-30", department, municipality, MaritalStatus.SINGLE, null));
        assertThrows(DataIntegrityViolationException.class, () -> jdbcTemplate.update(
                "INSERT INTO credit_applications (person_id, active_person_id, monthly_income, monthly_expenses, dependents, requested_amount, status, created_at) VALUES (?, NULL, 0, 0, 0, 1, 'ACTIVE', CURRENT_TIMESTAMP)", person.getId()));
    }

    private CreditApplication application(Person person) {
        return new CreditApplication(person, BigDecimal.ZERO, BigDecimal.ZERO, 0, BigDecimal.ONE);
    }
}
