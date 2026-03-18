package com.fleet.system.repository;

import com.fleet.system.domain.RoutePoint;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the RoutePoint entity.
 */
@SuppressWarnings("unused")
@Repository
public interface RoutePointRepository extends JpaRepository<RoutePoint, Long> {}
