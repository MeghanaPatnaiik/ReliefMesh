package com.reliefmesh.repository;

import com.reliefmesh.entity.RequestStatus;
import com.reliefmesh.entity.ResourceRequest;
import com.reliefmesh.entity.UrgencyLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRequestRepository extends JpaRepository<ResourceRequest, Long> {
    List<ResourceRequest> findByCampId(Long campId);
    List<ResourceRequest> findByStatus(RequestStatus status);
    List<ResourceRequest> findByUrgencyLevel(UrgencyLevel urgencyLevel);
    List<ResourceRequest> findByRequestedById(Long userId);

    @Query("SELECT r FROM ResourceRequest r WHERE r.camp.id = :campId AND r.status IN ('PENDING','PARTIALLY_FULFILLED') ORDER BY r.urgencyLevel DESC, r.createdAt ASC")
    List<ResourceRequest> findActiveByCampId(@Param("campId") Long campId);

    @Query("SELECT r FROM ResourceRequest r WHERE r.status IN ('PENDING','PARTIALLY_FULFILLED') ORDER BY r.urgencyLevel DESC, r.createdAt ASC")
    List<ResourceRequest> findAllActiveRequests();

    @Query("SELECT COUNT(r) FROM ResourceRequest r WHERE r.status = :status")
    Long countByStatus(@Param("status") RequestStatus status);
}
