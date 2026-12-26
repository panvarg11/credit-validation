package co.edu.cun.creditvalidation.service;

import co.edu.cun.creditvalidation.dto.ApplicationResponse;
import co.edu.cun.creditvalidation.dto.CreateApplicationRequest;
import co.edu.cun.creditvalidation.dto.PersonResponse;
import co.edu.cun.creditvalidation.dto.UpdateApplicationRequest;
import co.edu.cun.creditvalidation.entity.CreditApplication;
import co.edu.cun.creditvalidation.entity.Person;
import co.edu.cun.creditvalidation.exception.BusinessException;
import co.edu.cun.creditvalidation.repository.CreditApplicationRepository;
import co.edu.cun.creditvalidation.repository.PersonRepository;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationService {
    private final CreditApplicationRepository applications;
    private final PersonRepository people;
    public ApplicationService(CreditApplicationRepository applications, PersonRepository people) { this.applications = applications; this.people = people; }

    @Transactional
    public ApplicationResponse create(CreateApplicationRequest request) {
        Person person = people.findById(request.personId()).orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "No se encontró la persona seleccionada"));
        CreditApplication application = new CreditApplication(person, request.monthlyIncome(), request.monthlyExpenses(), request.dependents(), request.requestedAmount());
        try { return response(applications.saveAndFlush(application)); }
        catch (DataIntegrityViolationException exception) { throw new BusinessException(HttpStatus.CONFLICT, "La persona ya tiene una solicitud activa"); }
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> list() { return applications.findAllByOrderByCreatedAtDesc().stream().map(this::response).toList(); }

    @Transactional(readOnly = true)
    public ApplicationResponse get(long id) { return response(find(id)); }

    @Transactional
    public ApplicationResponse update(long id, UpdateApplicationRequest request) {
        CreditApplication application = find(id);
        application.update(request.monthlyIncome(), request.monthlyExpenses(), request.dependents(), request.requestedAmount());
        applications.flush();
        return response(application);
    }

    @Transactional
    public void delete(long id) { applications.delete(find(id)); }

    @Transactional
    public long deleteAll() {
        long count = applications.count();
        applications.deleteAllInBatch();
        return count;
    }

    private CreditApplication find(long id) { return applications.findById(id).orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "No se encontró la solicitud")); }
    private ApplicationResponse response(CreditApplication application) {
        Person person = application.getPerson();
        PersonResponse personResponse = new PersonResponse(person.getId(), person.getDocumentType().name(), person.getDocumentNumber(), person.getFirstName(), person.getLastName(),
                person.getBirthDate(), person.getAddress(), person.getDepartment().getCode(), person.getDepartment().getName(), person.getMunicipality().getCode(),
                person.getMunicipality().getName(), person.getMaritalStatus(), person.getPostalCode());
        return new ApplicationResponse(application.getId(), personResponse, application.getMonthlyIncome(), application.getMonthlyExpenses(), application.getDependents(),
                application.getRequestedAmount(), application.getStatus(), application.getCreatedAt());
    }
}
