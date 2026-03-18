package com.fleet.system.repository;

import com.fleet.system.domain.CargoEvent;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the CargoEvent entity.
 */
@SuppressWarnings("unused")
@Repository
public interface CargoEventRepository extends JpaRepository<CargoEvent, Long> {}
