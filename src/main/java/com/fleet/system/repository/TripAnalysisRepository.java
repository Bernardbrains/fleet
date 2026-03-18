package com.fleet.system.repository;

import com.fleet.system.domain.TripAnalysis;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the TripAnalysis entity.
 */
@SuppressWarnings("unused")
@Repository
public interface TripAnalysisRepository extends JpaRepository<TripAnalysis, Long> {}
