package com.fleet.system.repository;

import com.fleet.system.domain.DoorEvent;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the DoorEvent entity.
 */
@SuppressWarnings("unused")
@Repository
public interface DoorEventRepository extends JpaRepository<DoorEvent, Long> {}
