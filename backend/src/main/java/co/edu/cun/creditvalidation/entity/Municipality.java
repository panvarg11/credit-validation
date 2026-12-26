package co.edu.cun.creditvalidation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "municipalities")
public class Municipality {
    @Id @Column(length = 5) private String code;
    @Column(nullable = false, length = 120) private String name;
    @Column(name = "division_type", length = 32) private String divisionType;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "department_code", nullable = false) private Department department;
    protected Municipality() {}
    public Municipality(String code, String name, Department department) { this(code, name, department, "Municipio"); }
    public Municipality(String code, String name, Department department, String divisionType) { this.code = code; this.name = name; this.department = department; this.divisionType = divisionType; }
    public void update(String name, Department department, String divisionType) { this.name = name; this.department = department; this.divisionType = divisionType; }
    public String getCode() { return code; }
    public String getName() { return name; }
    public String getDivisionType() { return divisionType; }
    public Department getDepartment() { return department; }
}
