package ph.saklolo.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import ph.saklolo.model.*;
import ph.saklolo.repository.*;
import java.util.*;

@RestController @RequestMapping("/api")
public class ApiController {
    private final AssistanceRequestRepository requests;
    private final EvacuationCenterRepository centers;
    private final ReliefItemRepository items;
    private final AppUserRepository users;
    public ApiController(AssistanceRequestRepository r, EvacuationCenterRepository c, ReliefItemRepository i, AppUserRepository u) {
        requests=r;centers=c;items=i;users=u;
    }
    @GetMapping("/health") public Map<String,String> health() {return Map.of("status","ok");}
    private AppUser currentUser(Authentication auth) {
        return users.findById(Long.valueOf(auth.getName()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Account not found"));
    }
    @GetMapping("/requests") public List<AssistanceRequest> requests(Authentication auth) {
        AppUser u=currentUser(auth);
        return u.role==AppUser.Role.ADMIN ? requests.findAllByOrderByCreatedAtDesc()
            : requests.findByResidentUserIdOrderByCreatedAtDesc(u.id);
    }
    public record RequestInput(@NotBlank @Size(max=100) String barangay,
        @NotBlank @Size(max=30) String contactNumber,
        @NotBlank @Size(max=100) String category,
        @NotBlank @Size(max=1000) String description,
        @NotNull @Min(1) @Max(10000) Integer householdSize) {}
    @PostMapping("/requests") @ResponseStatus(HttpStatus.CREATED)
    public AssistanceRequest create(@Valid @RequestBody RequestInput input, Authentication auth) {
        AppUser u=currentUser(auth);
        AssistanceRequest req=new AssistanceRequest();
        req.residentUser=u; req.residentName=u.fullName;
        req.barangay=input.barangay().trim();req.contactNumber=input.contactNumber().trim();
        req.category=input.category().trim();req.description=input.description().trim();req.householdSize=input.householdSize();
        req.status=AssistanceRequest.Status.PENDING;
        return requests.save(req);
    }
    public record StatusInput(@NotNull AssistanceRequest.Status status) {}
    @PatchMapping("/requests/{id}/status") public AssistanceRequest status(@PathVariable Long id, @Valid @RequestBody StatusInput input) {
        AssistanceRequest req=requests.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Request not found"));
        req.status=input.status();return requests.save(req);
    }
    @GetMapping("/centers") public List<EvacuationCenter> centers(){return centers.findAll();}
    @PostMapping("/centers") @ResponseStatus(HttpStatus.CREATED)
    public EvacuationCenter addCenter(@Valid @RequestBody EvacuationCenter c){
        validateCenter(c);c.id=null;return centers.save(c);
    }
    @PutMapping("/centers/{id}") public EvacuationCenter updateCenter(@PathVariable Long id,@Valid @RequestBody EvacuationCenter c){
        if(!centers.existsById(id))throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        validateCenter(c);c.id=id;return centers.save(c);
    }
    @DeleteMapping("/centers/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeCenter(@PathVariable Long id) {
        if(!centers.existsById(id))throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        centers.deleteById(id);
    }
    private void validateCenter(EvacuationCenter c) {
        if(c.occupants>c.capacity)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Occupancy exceeds capacity");
    }
    @GetMapping("/inventory") public List<ReliefItem> inventory(){return items.findAll();}
    @PostMapping("/inventory") @ResponseStatus(HttpStatus.CREATED)
    public ReliefItem addItem(@Valid @RequestBody ReliefItem i){i.id=null;return items.save(i);}
    @PutMapping("/inventory/{id}") public ReliefItem updateItem(@PathVariable Long id,@Valid @RequestBody ReliefItem i){
        if(!items.existsById(id))throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        i.id=id;return items.save(i);
    }
    @DeleteMapping("/inventory/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeItem(@PathVariable Long id) {
        if(!items.existsById(id))throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        items.deleteById(id);
    }
    @GetMapping("/stats") public Map<String,Object> stats(){
        var r=requests.findAll();var c=centers.findAll();var i=items.findAll();
        return Map.of("totalRequests",r.size(),
            "pendingRequests",r.stream().filter(x->x.status==AssistanceRequest.Status.PENDING).count(),
            "inProgressRequests",r.stream().filter(x->x.status==AssistanceRequest.Status.IN_PROGRESS).count(),
            "resolvedRequests",r.stream().filter(x->x.status==AssistanceRequest.Status.RESOLVED).count(),
            "centers",c.size(),"evacuees",c.stream().mapToInt(x->x.occupants).sum(),
            "lowStockItems",i.stream().filter(x->x.quantity<=x.minimumStock).count());
    }
}
