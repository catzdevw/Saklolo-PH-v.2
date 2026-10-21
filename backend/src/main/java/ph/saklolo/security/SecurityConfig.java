package ph.saklolo.security;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.*;

@Configuration @EnableWebSecurity
public class SecurityConfig {
    private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);
    @Value("${saklolo.jwt.secret:}") private String configuredSecret;
    @Value("${saklolo.security.require-configured-jwt-secret:false}") private boolean requireConfiguredJwtSecret;
    @Value("${saklolo.cors.allowed-origins:http://localhost:5173,http://127.0.0.1:5173}") private String allowedOrigins;

    @Bean public SecretKey jwtKey() {
        byte[] secret;
        if (configuredSecret == null || configuredSecret.isBlank()) {
            if (requireConfiguredJwtSecret) throw new IllegalStateException("JWT_SECRET must be configured for production");
            secret = new byte[32]; new SecureRandom().nextBytes(secret);
            log.warn("JWT_SECRET not provided. Generated a temporary signing key; sessions expire on backend restart. Set JWT_SECRET for stable local sessions.");
        } else {
            secret = configuredSecret.getBytes(StandardCharsets.UTF_8);
            if (secret.length < 32) throw new IllegalArgumentException("JWT_SECRET must contain at least 32 UTF-8 bytes");
        }
        return new SecretKeySpec(secret, "HmacSHA256");
    }
    @Bean public JwtEncoder jwtEncoder(SecretKey key) { return new NimbusJwtEncoder(new ImmutableSecret<>(key)); }
    @Bean public JwtDecoder jwtDecoder(SecretKey key) { return NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build(); }
    @Bean public PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

    @Bean public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        JwtGrantedAuthoritiesConverter grants = new JwtGrantedAuthoritiesConverter();
        grants.setAuthoritiesClaimName("role"); grants.setAuthorityPrefix("ROLE_");
        JwtAuthenticationConverter jwtAuth = new JwtAuthenticationConverter(); jwtAuth.setJwtGrantedAuthoritiesConverter(grants);
        return http.cors(cors -> {}).csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/health", "/api/auth/login", "/api/auth/register", "/error").permitAll()
                .requestMatchers("/api/auth/me").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/centers").authenticated()
                .requestMatchers("/api/requests/*/status", "/api/stats", "/api/inventory", "/api/inventory/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/centers").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/centers/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/centers/**").hasRole("ADMIN")
                .requestMatchers("/api/requests", "/api/requests/**").authenticated()
                .anyRequest().denyAll())
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuth)))
            .build();
    }
    @Bean public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cors = new CorsConfiguration();
        cors.setAllowedOrigins(Arrays.stream(allowedOrigins.split(","))
            .map(String::trim).filter(value -> !value.isBlank()).toList());
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cors.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", cors);
        return source;
    }
}
