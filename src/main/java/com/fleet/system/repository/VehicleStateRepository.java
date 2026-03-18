package com.fleet.system.repository;

import com.fleet.system.domain.VehicleState;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the VehicleState entity.
 */
@SuppressWarnings("unused")
@Repository
public interface VehicleStateRepository extends JpaRepository<VehicleState, Long> {}
