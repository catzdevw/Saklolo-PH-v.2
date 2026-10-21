package ph.saklolo.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import ph.saklolo.model.*;
import ph.saklolo.repository.*;
import java.util.Locale;

@Configuration public class SeedData {
    private static final Logger log=LoggerFactory.getLogger(SeedData.class);
    @Bean CommandLineRunner seed(EvacuationCenterRepository centers, ReliefItemRepository items,
        AppUserRepository users, PasswordEncoder passwords,
        @Value("${saklolo.demo.seed:true}") boolean seedDemo,
        @Value("${saklolo.admin.email:admin@sakloloph.local}") String adminEmail,
        @Value("${saklolo.admin.password:}") String adminPassword) {
        return args -> {
            if (seedDemo && centers.count()==0) {
                var c=new EvacuationCenter();c.name="Barangay Hall Evacuation Center";c.barangay="Sample Barangay";
                c.capacity=200;c.occupants=65;centers.save(c);
            }
            if (seedDemo && items.count()==0) {
                var i=new ReliefItem();i.name="Food Packs";i.unit="packs";i.quantity=350;i.minimumStock=100;items.save(i);
                var w=new ReliefItem();w.name="Drinking Water";w.unit="bottles";w.quantity=90;w.minimumStock=100;items.save(w);
            }
            if (adminPassword!=null && !adminPassword.isBlank()) {
                if (adminPassword.length()<12) throw new IllegalArgumentException("DEMO_ADMIN_PASSWORD must be at least 12 characters");
                String email=adminEmail.trim().toLowerCase(Locale.ROOT);
                if (!users.existsByEmail(email)) {
                    AppUser admin=new AppUser();admin.fullName="SakloloPH Administrator";admin.email=email;
                    admin.passwordHash=passwords.encode(adminPassword);admin.role=AppUser.Role.ADMIN;
                    users.save(admin);log.info("Demo administrator created for {}",email);
                }
            } else log.warn("No demo admin created. Set DEMO_ADMIN_PASSWORD (12+ characters) and restart to provision an admin account.");
        };
    }
}
