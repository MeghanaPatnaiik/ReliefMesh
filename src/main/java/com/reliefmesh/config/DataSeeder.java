package com.reliefmesh.config;

import com.reliefmesh.entity.*;
import com.reliefmesh.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final ReliefCampRepository campRepository;
    private final InventoryItemRepository inventoryRepository;
    private final ResourceRequestRepository requestRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, ReliefCampRepository campRepository,
                      InventoryItemRepository inventoryRepository,
                      ResourceRequestRepository requestRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.campRepository = campRepository;
        this.inventoryRepository = inventoryRepository;
        this.requestRepository = requestRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) return;
        log.info("Seeding demo data...");

        User admin = userRepository.save(User.builder().fullName("Admin User").email("admin@reliefmesh.org")
                .password(passwordEncoder.encode("admin123")).role(Role.ADMIN)
                .phone("+91-9000000001").organization("ReliefMesh HQ").enabled(true).accountNonLocked(true).build());

        User coord1 = userRepository.save(User.builder().fullName("Priya Sharma").email("priya@reliefmesh.org")
                .password(passwordEncoder.encode("coord123")).role(Role.COORDINATOR)
                .phone("+91-9000000002").organization("Chennai Relief Corps").enabled(true).accountNonLocked(true).build());

        User coord2 = userRepository.save(User.builder().fullName("Arjun Mehta").email("arjun@reliefmesh.org")
                .password(passwordEncoder.encode("coord123")).role(Role.COORDINATOR)
                .phone("+91-9000000003").organization("Vellore District Relief").enabled(true).accountNonLocked(true).build());

        userRepository.save(User.builder().fullName("Sunita NGO").email("donor@reliefmesh.org")
                .password(passwordEncoder.encode("donor123")).role(Role.DONOR)
                .phone("+91-9000000004").organization("Sunita Foundation").enabled(true).accountNonLocked(true).build());

        userRepository.save(User.builder().fullName("Ravi Kumar").email("citizen@reliefmesh.org")
                .password(passwordEncoder.encode("citizen123")).role(Role.CITIZEN)
                .phone("+91-9000000005").enabled(true).accountNonLocked(true).build());

        ReliefCamp camp1 = campRepository.save(ReliefCamp.builder()
                .name("VIT Chennai Relief Camp").address("VIT Chennai Campus, Vandalur-Kelambakkam Road")
                .district("Chennai").state("Tamil Nadu").latitude(12.8406).longitude(80.1534)
                .capacity(500).currentOccupancy(342).status(CampStatus.ACTIVE)
                .disasterType("Cyclone").contactPerson("Priya Sharma").contactPhone("+91-9000000002")
                .coordinator(coord1).build());

        ReliefCamp camp2 = campRepository.save(ReliefCamp.builder()
                .name("VIT Vellore Main Camp").address("VIT Vellore, Tiruvalam Road, Katpadi")
                .district("Vellore").state("Tamil Nadu").latitude(12.9692).longitude(79.1559)
                .capacity(800).currentOccupancy(611).status(CampStatus.ACTIVE)
                .disasterType("Flood").contactPerson("Arjun Mehta").contactPhone("+91-9000000003")
                .coordinator(coord2).build());

        campRepository.save(ReliefCamp.builder()
                .name("Govt School Relief Center").address("GHS School, Anna Nagar, Chennai")
                .district("Chennai").state("Tamil Nadu").latitude(13.0850).longitude(80.2101)
                .capacity(300).currentOccupancy(300).status(CampStatus.FULL)
                .disasterType("Cyclone").contactPerson("Admin User").contactPhone("+91-9000000001")
                .coordinator(admin).build());

        ReliefCamp camp4 = campRepository.save(ReliefCamp.builder()
                .name("Coimbatore Flood Relief Camp").address("PSG College of Technology, Peelamedu")
                .district("Coimbatore").state("Tamil Nadu").latitude(11.0168).longitude(76.9558)
                .capacity(600).currentOccupancy(410).status(CampStatus.ACTIVE)
                .disasterType("Flood").contactPerson("Arjun Mehta").contactPhone("+91-9000000003")
                .coordinator(coord2).build());

        inventoryRepository.save(InventoryItem.builder().camp(camp1).resourceName("Rice").category(ResourceCategory.FOOD).quantity(150.0).unit("kg").minimumThreshold(50.0).build());
        inventoryRepository.save(InventoryItem.builder().camp(camp1).resourceName("Drinking Water").category(ResourceCategory.WATER).quantity(500.0).unit("L").minimumThreshold(200.0).build());
        inventoryRepository.save(InventoryItem.builder().camp(camp1).resourceName("Paracetamol").category(ResourceCategory.MEDICINE).quantity(8.0).unit("boxes").minimumThreshold(20.0).build());
        inventoryRepository.save(InventoryItem.builder().camp(camp1).resourceName("Blankets").category(ResourceCategory.CLOTHING).quantity(200.0).unit("pcs").minimumThreshold(100.0).build());
        inventoryRepository.save(InventoryItem.builder().camp(camp1).resourceName("Sanitary Kits").category(ResourceCategory.SANITATION).quantity(5.0).unit("kits").minimumThreshold(30.0).build());
        inventoryRepository.save(InventoryItem.builder().camp(camp2).resourceName("Rice").category(ResourceCategory.FOOD).quantity(300.0).unit("kg").minimumThreshold(100.0).build());
        inventoryRepository.save(InventoryItem.builder().camp(camp2).resourceName("Dal").category(ResourceCategory.FOOD).quantity(120.0).unit("kg").minimumThreshold(50.0).build());
        inventoryRepository.save(InventoryItem.builder().camp(camp2).resourceName("Drinking Water").category(ResourceCategory.WATER).quantity(800.0).unit("L").minimumThreshold(300.0).build());
        inventoryRepository.save(InventoryItem.builder().camp(camp2).resourceName("Tarpaulin Sheets").category(ResourceCategory.SHELTER).quantity(2.0).unit("sheets").minimumThreshold(20.0).build());

        requestRepository.save(ResourceRequest.builder().camp(camp1).resourceName("Paracetamol").category(ResourceCategory.MEDICINE)
                .quantityRequested(50.0).quantityFulfilled(0.0).unit("boxes")
                .description("Urgent need for fever medicine").urgencyLevel(UrgencyLevel.CRITICAL)
                .status(RequestStatus.PENDING).requestedBy(coord1).build());

        requestRepository.save(ResourceRequest.builder().camp(camp1).resourceName("Sanitary Kits").category(ResourceCategory.SANITATION)
                .quantityRequested(100.0).quantityFulfilled(0.0).unit("kits")
                .description("For women and children").urgencyLevel(UrgencyLevel.HIGH)
                .status(RequestStatus.PENDING).requestedBy(coord1).build());

        requestRepository.save(ResourceRequest.builder().camp(camp2).resourceName("Tarpaulin Sheets").category(ResourceCategory.SHELTER)
                .quantityRequested(50.0).quantityFulfilled(10.0).unit("sheets")
                .description("Emergency shelter sheets").urgencyLevel(UrgencyLevel.CRITICAL)
                .status(RequestStatus.PARTIALLY_FULFILLED).requestedBy(coord2).build());

        requestRepository.save(ResourceRequest.builder().camp(camp4).resourceName("Drinking Water").category(ResourceCategory.WATER)
                .quantityRequested(1000.0).quantityFulfilled(0.0).unit("L")
                .description("Municipal supply disrupted").urgencyLevel(UrgencyLevel.CRITICAL)
                .status(RequestStatus.PENDING).requestedBy(coord2).build());

        log.info("Demo data seeded! admin@reliefmesh.org / admin123");
    }
}
