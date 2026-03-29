package com.reliefmesh.repository;

import com.reliefmesh.entity.Donation;
import com.reliefmesh.entity.DonationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DonationRepository extends JpaRepository<Donation, Long> {
    List<Donation> findByCampId(Long campId);
    List<Donation> findByDonorId(Long donorId);
    List<Donation> findByRequestId(Long requestId);
    List<Donation> findByStatus(DonationStatus status);

    @Query("SELECT COUNT(d) FROM Donation d WHERE d.camp.id = :campId")
    Long countByCampId(@Param("campId") Long campId);

    @Query("SELECT d FROM Donation d WHERE d.donor IS NULL ORDER BY d.donatedAt DESC")
    List<Donation> findAnonymousDonations();
}
