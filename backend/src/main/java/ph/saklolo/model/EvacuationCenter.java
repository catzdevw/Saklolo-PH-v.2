package ph.saklolo.model;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
@Entity public class EvacuationCenter {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @NotBlank public String name;
 @NotBlank public String barangay;
 @Min(1) public int capacity;
 @Min(0) public int occupants;
}
