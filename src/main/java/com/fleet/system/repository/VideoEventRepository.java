package com.fleet.system.repository;

import com.fleet.system.domain.VideoEvent;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the VideoEvent entity.
 */
@SuppressWarnings("unused")
@Repository
public interface VideoEventRepository extends JpaRepository<VideoEvent, Long> {}
