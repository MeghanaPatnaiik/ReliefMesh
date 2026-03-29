package com.reliefmesh.repository;

import com.reliefmesh.entity.CampStatus;
import com.reliefmesh.entity.ReliefCamp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReliefCampRepository extends JpaRepository<ReliefCamp, Long> {
    List<ReliefCamp> findByStatus(CampStatus status);
    List<ReliefCamp> findByCoordinatorId(Long coordinatorId);
    List<ReliefCamp> findByDistrict(String district);
    List<ReliefCamp> findByState(String state);

    @Query("SELECT rc FROM ReliefCamp rc WHERE rc.status = 'ACTIVE' ORDER BY rc.createdAt DESC")
    List<ReliefCamp> findAllActiveCamps();

    @Query("SELECT COUNT(rc) FROM ReliefCamp rc WHERE rc.status = :status")
    Long countByStatus(@Param("status") CampStatus status);

    @Query("SELECT SUM(rc.currentOccupancy) FROM ReliefCamp rc WHERE rc.status = 'ACTIVE'")
    Long sumCurrentOccupancy();
}
