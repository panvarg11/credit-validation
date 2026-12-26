package co.edu.cun.creditvalidation.controller;

import co.edu.cun.creditvalidation.dto.ApplicationResponse;
import co.edu.cun.creditvalidation.dto.CreateApplicationRequest;
import co.edu.cun.creditvalidation.service.ApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
    private final ApplicationService service;
    public ApplicationController(ApplicationService service) { this.service = service; }

    @PostMapping
    @Operation(summary = "Crear una solicitud", description = "Valida y almacena una solicitud nueva en estado ACTIVE")
    public ResponseEntity<ApplicationResponse> create(@Valid @RequestBody CreateApplicationRequest request) {
        ApplicationResponse response = service.create(request);
        return ResponseEntity.created(URI.create("/api/applications/" + response.id())).body(response);
    }
    @GetMapping
    @Operation(summary = "Listar todas las solicitudes")
    public List<ApplicationResponse> list() { return service.list(); }
    @org.springframework.web.bind.annotation.GetMapping("/{id}")
    @Operation(summary = "Consultar una solicitud")
    public ApplicationResponse get(@PathVariable long id) { return service.get(id); }
    @org.springframework.web.bind.annotation.PutMapping("/{id}")
    @Operation(summary = "Actualizar datos financieros de una solicitud")
    public ApplicationResponse update(@PathVariable long id, @Valid @RequestBody co.edu.cun.creditvalidation.dto.UpdateApplicationRequest request) { return service.update(id, request); }
    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar una solicitud por identificador")
    public ResponseEntity<Void> delete(@PathVariable long id) { service.delete(id); return ResponseEntity.noContent().build(); }
    @DeleteMapping
    @Operation(summary = "Eliminar todas las solicitudes")
    public Map<String, Long> deleteAll() { return Map.of("deletedCount", service.deleteAll()); }
}
