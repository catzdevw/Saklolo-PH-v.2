package ph.saklolo.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.Instant;

@Entity
@Table(name = "app_users", uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class AppUser {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 120) public String fullName;
    @Column(nullable = false, length = 190) public String email;
    @JsonIgnore @Column(nullable = false) public String passwordHash;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public Role role = Role.RESIDENT;
    @Column(nullable = false, updatable = false) public Instant createdAt = Instant.now();
    public enum Role { RESIDENT, ADMIN }
}
