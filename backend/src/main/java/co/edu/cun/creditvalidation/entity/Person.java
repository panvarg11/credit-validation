package co.edu.cun.creditvalidation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import java.util.ArrayList;
import java.util.List;
import java.time.LocalDate;

@Entity
@Table(name = "people", uniqueConstraints = @UniqueConstraint(name = "uk_person_document", columnNames = {"document_type", "document_number"}),
        indexes = @Index(name = "idx_person_municipality", columnList = "municipality_code"))
public class Person {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Enumerated(EnumType.STRING) @Column(name = "document_type", nullable = false, length = 3) private DocumentType documentType;
    @Column(name = "document_number", nullable = false, length = 20) private String documentNumber;
    @Column(name = "first_name", nullable = false, length = 100) private String firstName;
    @Column(name = "last_name", nullable = false, length = 100) private String lastName;
    @Column(name = "birth_date", nullable = false) private LocalDate birthDate;
    @Column(nullable = false, length = 200) private String address;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "department_code", nullable = false) private Department department;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "municipality_code", nullable = false) private Municipality municipality;
    @Enumerated(EnumType.STRING) @Column(name = "marital_status", nullable = false, length = 20) private MaritalStatus maritalStatus;
    @Column(name = "postal_code", length = 6) private String postalCode;
    @OneToMany(mappedBy = "person") private List<CreditApplication> applications = new ArrayList<>();

    protected Person() {}
    public Person(DocumentType documentType, String documentNumber, String firstName, String lastName, LocalDate birthDate,
                  String address, Department department, Municipality municipality, MaritalStatus maritalStatus, String postalCode) {
        this.documentType = documentType; this.documentNumber = documentNumber; this.firstName = firstName; this.lastName = lastName;
        this.birthDate = birthDate; this.address = address; this.department = department; this.municipality = municipality;
        this.maritalStatus = maritalStatus; this.postalCode = postalCode;
    }
    public Long getId() { return id; }
    public DocumentType getDocumentType() { return documentType; }
    public String getDocumentNumber() { return documentNumber; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public LocalDate getBirthDate() { return birthDate; }
    public String getAddress() { return address; }
    public Department getDepartment() { return department; }
    public Municipality getMunicipality() { return municipality; }
    public MaritalStatus getMaritalStatus() { return maritalStatus; }
    public String getPostalCode() { return postalCode; }
    public void update(String firstName, String lastName, DocumentType documentType, String documentNumber, LocalDate birthDate,
                       String address, Department department, Municipality municipality, MaritalStatus maritalStatus, String postalCode) {
        this.firstName = firstName; this.lastName = lastName; this.documentType = documentType; this.documentNumber = documentNumber;
        this.birthDate = birthDate; this.address = address; this.department = department; this.municipality = municipality;
        this.maritalStatus = maritalStatus; this.postalCode = postalCode;
    }
}
