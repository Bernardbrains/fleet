package com.fleet.system.web.rest;

import com.fleet.system.domain.TripAnalysis;
import com.fleet.system.repository.TripAnalysisRepository;
import com.fleet.system.web.rest.errors.BadRequestAlertException;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Consumer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link com.fleet.system.domain.TripAnalysis}.
 */
@RestController
@RequestMapping("/api/trip-analyses")
@Transactional
public class TripAnalysisResource {

    private static final Logger LOG = LoggerFactory.getLogger(TripAnalysisResource.class);

    private static final String ENTITY_NAME = "tripAnalysis";

    @Value("${jhipster.clientApp.name:fleetSystem}")
    private String applicationName;

    private final TripAnalysisRepository tripAnalysisRepository;

    public TripAnalysisResource(TripAnalysisRepository tripAnalysisRepository) {
        this.tripAnalysisRepository = tripAnalysisRepository;
    }

    /**
     * {@code POST  /trip-analyses} : Create a new tripAnalysis.
     *
     * @param tripAnalysis the tripAnalysis to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new tripAnalysis, or with status {@code 400 (Bad Request)} if the tripAnalysis has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<TripAnalysis> createTripAnalysis(@RequestBody TripAnalysis tripAnalysis) throws URISyntaxException {
        LOG.debug("REST request to save TripAnalysis : {}", tripAnalysis);
        if (tripAnalysis.getId() != null) {
            throw new BadRequestAlertException("A new tripAnalysis cannot already have an ID", ENTITY_NAME, "idexists");
        }
        tripAnalysis = tripAnalysisRepository.save(tripAnalysis);
        return ResponseEntity.created(new URI("/api/trip-analyses/" + tripAnalysis.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, tripAnalysis.getId().toString()))
            .body(tripAnalysis);
    }

    /**
     * {@code PUT  /trip-analyses/:id} : Updates an existing tripAnalysis.
     *
     * @param id the id of the tripAnalysis to save.
     * @param tripAnalysis the tripAnalysis to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated tripAnalysis,
     * or with status {@code 400 (Bad Request)} if the tripAnalysis is not valid,
     * or with status {@code 500 (Internal Server Error)} if the tripAnalysis couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<TripAnalysis> updateTripAnalysis(
        @PathVariable(value = "id", required = false) final Long id,
        @RequestBody TripAnalysis tripAnalysis
    ) throws URISyntaxException {
        LOG.debug("REST request to update TripAnalysis : {}, {}", id, tripAnalysis);
        if (tripAnalysis.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, tripAnalysis.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!tripAnalysisRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        tripAnalysis = tripAnalysisRepository.save(tripAnalysis);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, tripAnalysis.getId().toString()))
            .body(tripAnalysis);
    }

    /**
     * {@code PATCH  /trip-analyses/:id} : Partial updates given fields of an existing tripAnalysis, field will ignore if it is null
     *
     * @param id the id of the tripAnalysis to save.
     * @param tripAnalysis the tripAnalysis to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated tripAnalysis,
     * or with status {@code 400 (Bad Request)} if the tripAnalysis is not valid,
     * or with status {@code 404 (Not Found)} if the tripAnalysis is not found,
     * or with status {@code 500 (Internal Server Error)} if the tripAnalysis couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<TripAnalysis> partialUpdateTripAnalysis(
        @PathVariable(value = "id", required = false) final Long id,
        @RequestBody TripAnalysis tripAnalysis
    ) throws URISyntaxException {
        LOG.debug("REST request to partial update TripAnalysis partially : {}, {}", id, tripAnalysis);
        if (tripAnalysis.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, tripAnalysis.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!tripAnalysisRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<TripAnalysis> result = tripAnalysisRepository
            .findById(tripAnalysis.getId())
            .map(existingTripAnalysis -> {
                updateIfPresent(existingTripAnalysis::setDeviationDistance, tripAnalysis.getDeviationDistance());
                updateIfPresent(existingTripAnalysis::setDeviationTime, tripAnalysis.getDeviationTime());
                updateIfPresent(existingTripAnalysis::setEfficiencyScore, tripAnalysis.getEfficiencyScore());
                updateIfPresent(existingTripAnalysis::setFuelEfficiency, tripAnalysis.getFuelEfficiency());
                updateIfPresent(existingTripAnalysis::setRiskScore, tripAnalysis.getRiskScore());
                updateIfPresent(existingTripAnalysis::setExpectedVsActualScore, tripAnalysis.getExpectedVsActualScore());

                return existingTripAnalysis;
            })
            .map(tripAnalysisRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, tripAnalysis.getId().toString())
        );
    }

    /**
     * {@code GET  /trip-analyses} : get all the Trip Analyses.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Trip Analyses in body.
     */
    @GetMapping("")
    public List<TripAnalysis> getAllTripAnalyses() {
        LOG.debug("REST request to get all TripAnalyses");
        return tripAnalysisRepository.findAll();
    }

    /**
     * {@code GET  /trip-analyses/:id} : get the "id" tripAnalysis.
     *
     * @param id the id of the tripAnalysis to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the tripAnalysis, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<TripAnalysis> getTripAnalysis(@PathVariable("id") Long id) {
        LOG.debug("REST request to get TripAnalysis : {}", id);
        Optional<TripAnalysis> tripAnalysis = tripAnalysisRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(tripAnalysis);
    }

    /**
     * {@code DELETE  /trip-analyses/:id} : delete the "id" tripAnalysis.
     *
     * @param id the id of the tripAnalysis to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTripAnalysis(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete TripAnalysis : {}", id);
        tripAnalysisRepository.deleteById(id);
        return ResponseEntity.noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, true, ENTITY_NAME, id.toString()))
            .build();
    }

    private <T> void updateIfPresent(Consumer<T> setter, T value) {
        if (value != null) {
            setter.accept(value);
        }
    }
}
