package ph.saklolo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.Instant;

@Entity @Table(name = "assistance_requests")
public class AssistanceRequest {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
    @NotBlank @Size(max=100) public String residentName;
    @NotBlank @Size(max=100) public String barangay;
    @NotBlank @Size(max=30) public String contactNumber;
    @NotBlank public String category;
    @NotBlank @Size(max=1000) @Column(length=1000) public String description;
    @Min(1) @Max(10000) public Integer householdSize;
    @Enumerated(EnumType.STRING) public Status status = Status.PENDING;
    public Instant createdAt = Instant.now();
    // Nullable for existing Sprint 1 records; they remain admin-visible, never resident-visible.
    @JsonIgnore @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resident_user_id") public AppUser residentUser;
    public enum Status { PENDING, IN_PROGRESS, RESOLVED }
    @PrePersist void init(){ if(status==null)status=Status.PENDING; if(createdAt==null)createdAt=Instant.now(); }
}
