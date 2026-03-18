package com.fleet.system.web.rest;

import com.fleet.system.domain.VehicleState;
import com.fleet.system.repository.VehicleStateRepository;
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
 * REST controller for managing {@link com.fleet.system.domain.VehicleState}.
 */
@RestController
@RequestMapping("/api/vehicle-states")
@Transactional
public class VehicleStateResource {

    private static final Logger LOG = LoggerFactory.getLogger(VehicleStateResource.class);

    private static final String ENTITY_NAME = "vehicleState";

    @Value("${jhipster.clientApp.name:fleetSystem}")
    private String applicationName;

    private final VehicleStateRepository vehicleStateRepository;

    public VehicleStateResource(VehicleStateRepository vehicleStateRepository) {
        this.vehicleStateRepository = vehicleStateRepository;
    }

    /**
     * {@code POST  /vehicle-states} : Create a new vehicleState.
     *
     * @param vehicleState the vehicleState to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new vehicleState, or with status {@code 400 (Bad Request)} if the vehicleState has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<VehicleState> createVehicleState(@Valid @RequestBody VehicleState vehicleState) throws URISyntaxException {
        LOG.debug("REST request to save VehicleState : {}", vehicleState);
        if (vehicleState.getId() != null) {
            throw new BadRequestAlertException("A new vehicleState cannot already have an ID", ENTITY_NAME, "idexists");
        }
        vehicleState = vehicleStateRepository.save(vehicleState);
        return ResponseEntity.created(new URI("/api/vehicle-states/" + vehicleState.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, vehicleState.getId().toString()))
            .body(vehicleState);
    }

    /**
     * {@code PUT  /vehicle-states/:id} : Updates an existing vehicleState.
     *
     * @param id the id of the vehicleState to save.
     * @param vehicleState the vehicleState to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated vehicleState,
     * or with status {@code 400 (Bad Request)} if the vehicleState is not valid,
     * or with status {@code 500 (Internal Server Error)} if the vehicleState couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<VehicleState> updateVehicleState(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody VehicleState vehicleState
    ) throws URISyntaxException {
        LOG.debug("REST request to update VehicleState : {}, {}", id, vehicleState);
        if (vehicleState.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, vehicleState.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!vehicleStateRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        vehicleState = vehicleStateRepository.save(vehicleState);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, vehicleState.getId().toString()))
            .body(vehicleState);
    }

    /**
     * {@code PATCH  /vehicle-states/:id} : Partial updates given fields of an existing vehicleState, field will ignore if it is null
     *
     * @param id the id of the vehicleState to save.
     * @param vehicleState the vehicleState to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated vehicleState,
     * or with status {@code 400 (Bad Request)} if the vehicleState is not valid,
     * or with status {@code 404 (Not Found)} if the vehicleState is not found,
     * or with status {@code 500 (Internal Server Error)} if the vehicleState couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<VehicleState> partialUpdateVehicleState(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody VehicleState vehicleState
    ) throws URISyntaxException {
        LOG.debug("REST request to partial update VehicleState partially : {}, {}", id, vehicleState);
        if (vehicleState.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, vehicleState.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!vehicleStateRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<VehicleState> result = vehicleStateRepository
            .findById(vehicleState.getId())
            .map(existingVehicleState -> {
                updateIfPresent(existingVehicleState::setTimestamp, vehicleState.getTimestamp());
                updateIfPresent(existingVehicleState::setFuelLevel, vehicleState.getFuelLevel());
                updateIfPresent(existingVehicleState::setEngineStatus, vehicleState.getEngineStatus());
                updateIfPresent(existingVehicleState::setMileage, vehicleState.getMileage());
                updateIfPresent(existingVehicleState::setTemperature, vehicleState.getTemperature());

                return existingVehicleState;
            })
            .map(vehicleStateRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, vehicleState.getId().toString())
        );
    }

    /**
     * {@code GET  /vehicle-states} : get all the Vehicle States.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Vehicle States in body.
     */
    @GetMapping("")
    public List<VehicleState> getAllVehicleStates() {
        LOG.debug("REST request to get all VehicleStates");
        return vehicleStateRepository.findAll();
    }

    /**
     * {@code GET  /vehicle-states/:id} : get the "id" vehicleState.
     *
     * @param id the id of the vehicleState to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the vehicleState, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<VehicleState> getVehicleState(@PathVariable("id") Long id) {
        LOG.debug("REST request to get VehicleState : {}", id);
        Optional<VehicleState> vehicleState = vehicleStateRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(vehicleState);
    }

    /**
     * {@code DELETE  /vehicle-states/:id} : delete the "id" vehicleState.
     *
     * @param id the id of the vehicleState to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVehicleState(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete VehicleState : {}", id);
        vehicleStateRepository.deleteById(id);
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
