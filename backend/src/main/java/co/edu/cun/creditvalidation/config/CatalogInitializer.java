package co.edu.cun.creditvalidation.config;

import co.edu.cun.creditvalidation.entity.Department;
import co.edu.cun.creditvalidation.entity.Municipality;
import co.edu.cun.creditvalidation.repository.DepartmentRepository;
import co.edu.cun.creditvalidation.repository.MunicipalityRepository;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class CatalogInitializer implements ApplicationRunner {
    private final DepartmentRepository departments;
    private final MunicipalityRepository municipalities;
    public CatalogInitializer(DepartmentRepository departments, MunicipalityRepository municipalities) { this.departments = departments; this.municipalities = municipalities; }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        try (var reader = new BufferedReader(new InputStreamReader(new ClassPathResource("catalogs/departments-2026.csv").getInputStream(), StandardCharsets.UTF_8))) {
            reader.lines().skip(1).forEach(line -> {
                String[] values = csvFields(line);
                Department department = departments.findById(values[0]).orElse(null);
                if (department == null || !department.getName().equals(values[1])) departments.save(new Department(values[0], values[1]));
            });
        }
        try (var reader = new BufferedReader(new InputStreamReader(new ClassPathResource("catalogs/divipola-2026.csv").getInputStream(), StandardCharsets.UTF_8))) {
            reader.lines().skip(1).forEach(line -> {
                String[] values = csvFields(line);
                Department department = departments.findById(values[0]).orElseThrow();
                Municipality municipality = municipalities.findById(values[2]).orElse(null);
                if (municipality == null) {
                    municipalities.save(new Municipality(values[2], values[3], department, values[4]));
                } else if (!values[3].equals(municipality.getName()) || !values[4].equals(municipality.getDivisionType())
                        || !values[0].equals(municipality.getDepartment().getCode())) {
                    municipality.update(values[3], department, values[4]);
                    municipalities.save(municipality);
                }
            });
        }
        long departmentCount = departments.count();
        long recordCount = municipalities.count();
        long municipalityCount = municipalities.countByDivisionType("Municipio");
        long nonMunicipalizedCount = municipalities.countByDivisionType("Área no municipalizada");
        long islandCount = municipalities.countByDivisionType("Isla");
        if (departmentCount != 33 || recordCount != 1122 || municipalityCount != 1103 || nonMunicipalizedCount != 18 || islandCount != 1)
            throw new IllegalStateException("El catálogo DIVIPOLA no coincide: departamentos=" + departmentCount + ", registros=" + recordCount
                    + ", municipios=" + municipalityCount + ", áreas=" + nonMunicipalizedCount + ", islas=" + islandCount);
    }

    private String[] csvFields(String line) {
        java.util.List<String> fields = new java.util.ArrayList<>();
        StringBuilder field = new StringBuilder();
        boolean quoted = false;
        for (int index = 0; index < line.length(); index++) {
            char current = line.charAt(index);
            if (current == '"') {
                if (quoted && index + 1 < line.length() && line.charAt(index + 1) == '"') { field.append('"'); index++; }
                else quoted = !quoted;
            } else if (current == ',' && !quoted) {
                fields.add(field.toString()); field.setLength(0);
            } else field.append(current);
        }
        fields.add(field.toString());
        return fields.toArray(String[]::new);
    }
}
