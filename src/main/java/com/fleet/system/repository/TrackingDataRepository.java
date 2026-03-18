package com.fleet.system.repository;

import com.fleet.system.domain.TrackingData;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the TrackingData entity.
 */
@SuppressWarnings("unused")
@Repository
public interface TrackingDataRepository extends JpaRepository<TrackingData, Long> {}
