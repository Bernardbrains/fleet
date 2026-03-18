package com.fleet.system.web.rest;

import com.fleet.system.domain.TrackingData;
import com.fleet.system.repository.TrackingDataRepository;
import com.fleet.system.web.rest.errors.BadRequestAlertException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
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
 * REST controller for managing {@link com.fleet.system.domain.TrackingData}.
 */
@RestController
@RequestMapping("/api/tracking-data")
@Transactional
public class TrackingDataResource {

    private static final Logger LOG = LoggerFactory.getLogger(TrackingDataResource.class);

    private static final String ENTITY_NAME = "trackingData";

    @Value("${jhipster.clientApp.name:fleetSystem}")
    private String applicationName;

    private final TrackingDataRepository trackingDataRepository;

    public TrackingDataResource(TrackingDataRepository trackingDataRepository) {
        this.trackingDataRepository = trackingDataRepository;
    }

    /**
     * {@code POST  /tracking-data} : Create a new trackingData.
     *
     * @param trackingData the trackingData to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new trackingData, or with status {@code 400 (Bad Request)} if the trackingData has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<TrackingData> createTrackingData(@Valid @RequestBody TrackingData trackingData) throws URISyntaxException {
        LOG.debug("REST request to save TrackingData : {}", trackingData);
        if (trackingData.getId() != null) {
            throw new BadRequestAlertException("A new trackingData cannot already have an ID", ENTITY_NAME, "idexists");
        }
        trackingData = trackingDataRepository.save(trackingData);
        return ResponseEntity.created(new URI("/api/tracking-data/" + trackingData.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, trackingData.getId().toString()))
            .body(trackingData);
    }

    /**
     * {@code PUT  /tracking-data/:id} : Updates an existing trackingData.
     *
     * @param id the id of the trackingData to save.
     * @param trackingData the trackingData to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated trackingData,
     * or with status {@code 400 (Bad Request)} if the trackingData is not valid,
     * or with status {@code 500 (Internal Server Error)} if the trackingData couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<TrackingData> updateTrackingData(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody TrackingData trackingData
    ) throws URISyntaxException {
        LOG.debug("REST request to update TrackingData : {}, {}", id, trackingData);
        if (trackingData.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, trackingData.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!trackingDataRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        trackingData = trackingDataRepository.save(trackingData);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, trackingData.getId().toString()))
            .body(trackingData);
    }

    /**
     * {@code PATCH  /tracking-data/:id} : Partial updates given fields of an existing trackingData, field will ignore if it is null
     *
     * @param id the id of the trackingData to save.
     * @param trackingData the trackingData to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated trackingData,
     * or with status {@code 400 (Bad Request)} if the trackingData is not valid,
     * or with status {@code 404 (Not Found)} if the trackingData is not found,
     * or with status {@code 500 (Internal Server Error)} if the trackingData couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<TrackingData> partialUpdateTrackingData(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody TrackingData trackingData
    ) throws URISyntaxException {
        LOG.debug("REST request to partial update TrackingData partially : {}, {}", id, trackingData);
        if (trackingData.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, trackingData.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!trackingDataRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<TrackingData> result = trackingDataRepository
            .findById(trackingData.getId())
            .map(existingTrackingData -> {
                updateIfPresent(existingTrackingData::setTimestamp, trackingData.getTimestamp());
                updateIfPresent(existingTrackingData::setLatitude, trackingData.getLatitude());
                updateIfPresent(existingTrackingData::setLongitude, trackingData.getLongitude());
                updateIfPresent(existingTrackingData::setSpeed, trackingData.getSpeed());
                updateIfPresent(existingTrackingData::setHeading, trackingData.getHeading());
                updateIfPresent(existingTrackingData::setIgnitionOn, trackingData.getIgnitionOn());
                updateIfPresent(existingTrackingData::setOdometer, trackingData.getOdometer());

                return existingTrackingData;
            })
            .map(trackingDataRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, trackingData.getId().toString())
        );
    }

    /**
     * {@code GET  /tracking-data} : get all the Tracking Data.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Tracking Data in body.
     */
    @GetMapping("")
    public List<TrackingData> getAllTrackingDatas() {
        LOG.debug("REST request to get all TrackingDatas");
        return trackingDataRepository.findAll();
    }

    /**
     * {@code GET  /tracking-data/:id} : get the "id" trackingData.
     *
     * @param id the id of the trackingData to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the trackingData, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<TrackingData> getTrackingData(@PathVariable("id") Long id) {
        LOG.debug("REST request to get TrackingData : {}", id);
        Optional<TrackingData> trackingData = trackingDataRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(trackingData);
    }

    /**
     * {@code DELETE  /tracking-data/:id} : delete the "id" trackingData.
     *
     * @param id the id of the trackingData to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTrackingData(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete TrackingData : {}", id);
        trackingDataRepository.deleteById(id);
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
