package com.fleet.system.repository;

import com.fleet.system.domain.SystemEvent;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the SystemEvent entity.
 */
@SuppressWarnings("unused")
@Repository
public interface SystemEventRepository extends JpaRepository<SystemEvent, Long> {}
