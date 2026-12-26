package co.edu.cun.creditvalidation.service;

import co.edu.cun.creditvalidation.dto.PersonRequest;
import co.edu.cun.creditvalidation.dto.PersonResponse;
import co.edu.cun.creditvalidation.dto.UpdatePersonRequest;
import co.edu.cun.creditvalidation.entity.Department;
import co.edu.cun.creditvalidation.entity.Municipality;
import co.edu.cun.creditvalidation.entity.Person;
import co.edu.cun.creditvalidation.exception.BusinessException;
import co.edu.cun.creditvalidation.repository.CreditApplicationRepository;
import co.edu.cun.creditvalidation.repository.DepartmentRepository;
import co.edu.cun.creditvalidation.repository.MunicipalityRepository;
import co.edu.cun.creditvalidation.repository.PersonRepository;
import co.edu.cun.creditvalidation.validation.PersonValidator;
import co.edu.cun.creditvalidation.validation.PersonValidator.ValidatedPerson;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PersonService {
    private final PersonRepository people;
    private final CreditApplicationRepository applications;
    private final DepartmentRepository departments;
    private final MunicipalityRepository municipalities;
    private final PersonValidator validator;

    public PersonService(PersonRepository people, CreditApplicationRepository applications, DepartmentRepository departments,
                         MunicipalityRepository municipalities, PersonValidator validator) {
        this.people = people; this.applications = applications; this.departments = departments; this.municipalities = municipalities; this.validator = validator;
    }

    @Transactional
    public PersonResponse create(PersonRequest request) {
        ValidatedPerson data = validator.validate(request);
        if (people.existsByDocumentTypeAndDocumentNumber(request.documentType(), data.documentNumber()))
            throw new BusinessException(HttpStatus.CONFLICT, "Ya existe una persona con ese tipo y número de documento");
        Person person = build(request, data);
        try { return response(people.saveAndFlush(person)); }
        catch (DataIntegrityViolationException exception) { throw new BusinessException(HttpStatus.CONFLICT, "Ya existe una persona con ese tipo y número de documento"); }
    }

    @Transactional(readOnly = true)
    public List<PersonResponse> list() { return people.findAllByOrderByIdAsc().stream().map(this::response).toList(); }

    @Transactional(readOnly = true)
    public PersonResponse get(long id) { return response(find(id)); }

    @Transactional
    public PersonResponse update(long id, UpdatePersonRequest request) {
        Person person = find(id);
        PersonRequest validationRequest = new PersonRequest(person.getDocumentType(), person.getDocumentNumber(), request.firstName(), request.lastName(),
                request.birthDate(), request.address(), request.departmentCode(), request.municipalityCode(), request.maritalStatus(), request.postalCode());
        ValidatedPerson data = validator.validate(validationRequest);
        Department department = department(request.departmentCode());
        Municipality municipality = municipality(request.municipalityCode());
        checkMunicipality(department, municipality);
        person.update(data.firstName(), data.lastName(), person.getDocumentType(), person.getDocumentNumber(), request.birthDate(), data.address(),
                department, municipality, request.maritalStatus(), data.postalCode());
        try { people.flush(); return response(person); }
        catch (DataIntegrityViolationException exception) { throw new BusinessException(HttpStatus.CONFLICT, "La identificación ya está registrada"); }
    }

    @Transactional
    public void delete(long id) {
        Person person = find(id);
        if (applications.existsByPersonId(id)) throw new BusinessException(HttpStatus.CONFLICT, "No se puede eliminar una persona asociada a solicitudes");
        people.delete(person);
    }

    private Person build(PersonRequest request, ValidatedPerson data) {
        Department department = department(request.departmentCode());
        Municipality municipality = municipality(request.municipalityCode());
        checkMunicipality(department, municipality);
        return new Person(request.documentType(), data.documentNumber(), data.firstName(), data.lastName(), request.birthDate(), data.address(),
                department, municipality, request.maritalStatus(), data.postalCode());
    }
    private Person find(long id) { return people.findById(id).orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "No se encontró la persona")); }
    private Department department(String code) { return departments.findById(code).orElseThrow(() -> new BusinessException(HttpStatus.BAD_REQUEST, "El departamento seleccionado no existe")); }
    private Municipality municipality(String code) { return municipalities.findByCodeAndDivisionType(code, "Municipio")
            .orElseThrow(() -> new BusinessException(HttpStatus.BAD_REQUEST, "El código territorial seleccionado no corresponde a un municipio disponible")); }
    private void checkMunicipality(Department department, Municipality municipality) {
        if (!municipality.getDepartment().getCode().equals(department.getCode())) throw new BusinessException(HttpStatus.BAD_REQUEST, "El municipio no pertenece al departamento seleccionado");
    }
    private PersonResponse response(Person person) {
        return new PersonResponse(person.getId(), person.getDocumentType().name(), person.getDocumentNumber(), person.getFirstName(), person.getLastName(),
                person.getBirthDate(), person.getAddress(), person.getDepartment().getCode(), person.getDepartment().getName(),
                person.getMunicipality().getCode(), person.getMunicipality().getName(), person.getMaritalStatus(), person.getPostalCode());
    }
}
