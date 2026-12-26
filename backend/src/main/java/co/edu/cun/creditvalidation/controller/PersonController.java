package co.edu.cun.creditvalidation.controller;

import co.edu.cun.creditvalidation.dto.PersonRequest;
import co.edu.cun.creditvalidation.dto.UpdatePersonRequest;
import co.edu.cun.creditvalidation.dto.PersonResponse;
import co.edu.cun.creditvalidation.service.PersonService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/people")
public class PersonController {
    private final PersonService service;
    public PersonController(PersonService service) { this.service = service; }

    @PostMapping @Operation(summary = "Crear una persona")
    public ResponseEntity<PersonResponse> create(@Valid @RequestBody PersonRequest request) {
        PersonResponse response = service.create(request);
        return ResponseEntity.created(URI.create("/api/people/" + response.id())).body(response);
    }
    @GetMapping @Operation(summary = "Consultar todas las personas")
    public List<PersonResponse> list() { return service.list(); }
    @GetMapping("/{id}") @Operation(summary = "Consultar una persona")
    public PersonResponse get(@PathVariable long id) { return service.get(id); }
    @PutMapping("/{id}") @Operation(summary = "Actualizar una persona")
    public PersonResponse update(@PathVariable long id, @Valid @RequestBody UpdatePersonRequest request) { return service.update(id, request); }
    @DeleteMapping("/{id}") @Operation(summary = "Eliminar una persona sin solicitudes asociadas")
    public ResponseEntity<Void> delete(@PathVariable long id) { service.delete(id); return ResponseEntity.noContent().build(); }
}
