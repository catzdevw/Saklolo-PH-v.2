package ph.saklolo.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import ph.saklolo.model.AppUser;
import ph.saklolo.repository.AppUserRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

@RestController @RequestMapping("/api/auth")
public class AuthController {
    private final AppUserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwt;
    public AuthController(AppUserRepository users, PasswordEncoder passwords, JwtEncoder jwt) {
        this.users=users;this.passwords=passwords;this.jwt=jwt;
    }
    public record RegisterInput(@NotBlank @Size(max=120) String fullName,
                                @NotBlank @Email @Size(max=190) String email,
                                @NotBlank @Size(min=8,max=72) String password) {}
    public record LoginInput(@NotBlank String email, @NotBlank String password) {}
    public record UserInfo(Long id, String fullName, String email, AppUser.Role role) {}
    public record AuthResponse(String token, UserInfo user) {}

    @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterInput input) {
        String email = input.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmail(email)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Email already registered");
        AppUser user = new AppUser(); user.email=email; user.fullName=input.fullName().trim();
        user.passwordHash=passwords.encode(input.password()); user.role=AppUser.Role.RESIDENT;
        try { return issue(users.saveAndFlush(user)); }
        catch (DataIntegrityViolationException e) { throw new ResponseStatusException(HttpStatus.CONFLICT,"Email already registered"); }
    }
    @PostMapping("/login") public AuthResponse login(@Valid @RequestBody LoginInput input) {
        AppUser user=users.findByEmail(input.email().trim().toLowerCase(Locale.ROOT))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password"));
        if (!passwords.matches(input.password(), user.passwordHash))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password");
        return issue(user);
    }
    @GetMapping("/me") public UserInfo me(Authentication auth) {
        AppUser user = users.findById(Long.valueOf(auth.getName()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Account not found"));
        return info(user);
    }
    private UserInfo info(AppUser u) { return new UserInfo(u.id,u.fullName,u.email,u.role); }
    private AuthResponse issue(AppUser u) {
        Instant now=Instant.now();
        JwtClaimsSet claims=JwtClaimsSet.builder().issuer("sakloloph")
            .subject(u.id.toString()).issuedAt(now).expiresAt(now.plus(8, ChronoUnit.HOURS))
            .claim("role",u.role.name()).build();
        String token=jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
        return new AuthResponse(token,info(u));
    }
}
