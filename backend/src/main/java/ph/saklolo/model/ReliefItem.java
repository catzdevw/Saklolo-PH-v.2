package ph.saklolo.model;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
@Entity public class ReliefItem {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @NotBlank public String name;
 @NotBlank public String unit;
 @Min(0) public int quantity;
 @Min(0) public int minimumStock;
}
