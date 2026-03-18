package com.fleet.system.web.rest;

import com.fleet.system.domain.CargoEvent;
import com.fleet.system.repository.CargoEventRepository;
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
 * REST controller for managing {@link com.fleet.system.domain.CargoEvent}.
 */
@RestController
@RequestMapping("/api/cargo-events")
@Transactional
public class CargoEventResource {

    private static final Logger LOG = LoggerFactory.getLogger(CargoEventResource.class);

    private static final String ENTITY_NAME = "cargoEvent";

    @Value("${jhipster.clientApp.name:fleetSystem}")
    private String applicationName;

    private final CargoEventRepository cargoEventRepository;

    public CargoEventResource(CargoEventRepository cargoEventRepository) {
        this.cargoEventRepository = cargoEventRepository;
    }

    /**
     * {@code POST  /cargo-events} : Create a new cargoEvent.
     *
     * @param cargoEvent the cargoEvent to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new cargoEvent, or with status {@code 400 (Bad Request)} if the cargoEvent has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<CargoEvent> createCargoEvent(@Valid @RequestBody CargoEvent cargoEvent) throws URISyntaxException {
        LOG.debug("REST request to save CargoEvent : {}", cargoEvent);
        if (cargoEvent.getId() != null) {
            throw new BadRequestAlertException("A new cargoEvent cannot already have an ID", ENTITY_NAME, "idexists");
        }
        cargoEvent = cargoEventRepository.save(cargoEvent);
        return ResponseEntity.created(new URI("/api/cargo-events/" + cargoEvent.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, cargoEvent.getId().toString()))
            .body(cargoEvent);
    }

    /**
     * {@code PUT  /cargo-events/:id} : Updates an existing cargoEvent.
     *
     * @param id the id of the cargoEvent to save.
     * @param cargoEvent the cargoEvent to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated cargoEvent,
     * or with status {@code 400 (Bad Request)} if the cargoEvent is not valid,
     * or with status {@code 500 (Internal Server Error)} if the cargoEvent couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<CargoEvent> updateCargoEvent(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody CargoEvent cargoEvent
    ) throws URISyntaxException {
        LOG.debug("REST request to update CargoEvent : {}, {}", id, cargoEvent);
        if (cargoEvent.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, cargoEvent.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!cargoEventRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        cargoEvent = cargoEventRepository.save(cargoEvent);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, cargoEvent.getId().toString()))
            .body(cargoEvent);
    }

    /**
     * {@code PATCH  /cargo-events/:id} : Partial updates given fields of an existing cargoEvent, field will ignore if it is null
     *
     * @param id the id of the cargoEvent to save.
     * @param cargoEvent the cargoEvent to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated cargoEvent,
     * or with status {@code 400 (Bad Request)} if the cargoEvent is not valid,
     * or with status {@code 404 (Not Found)} if the cargoEvent is not found,
     * or with status {@code 500 (Internal Server Error)} if the cargoEvent couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<CargoEvent> partialUpdateCargoEvent(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody CargoEvent cargoEvent
    ) throws URISyntaxException {
        LOG.debug("REST request to partial update CargoEvent partially : {}, {}", id, cargoEvent);
        if (cargoEvent.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, cargoEvent.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!cargoEventRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<CargoEvent> result = cargoEventRepository
            .findById(cargoEvent.getId())
            .map(existingCargoEvent -> {
                updateIfPresent(existingCargoEvent::setTimestamp, cargoEvent.getTimestamp());
                updateIfPresent(existingCargoEvent::setType, cargoEvent.getType());
                updateIfPresent(existingCargoEvent::setQuantityChange, cargoEvent.getQuantityChange());
                updateIfPresent(existingCargoEvent::setLocation, cargoEvent.getLocation());

                return existingCargoEvent;
            })
            .map(cargoEventRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, cargoEvent.getId().toString())
        );
    }

    /**
     * {@code GET  /cargo-events} : get all the Cargo Events.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Cargo Events in body.
     */
    @GetMapping("")
    public List<CargoEvent> getAllCargoEvents() {
        LOG.debug("REST request to get all CargoEvents");
        return cargoEventRepository.findAll();
    }

    /**
     * {@code GET  /cargo-events/:id} : get the "id" cargoEvent.
     *
     * @param id the id of the cargoEvent to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the cargoEvent, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<CargoEvent> getCargoEvent(@PathVariable("id") Long id) {
        LOG.debug("REST request to get CargoEvent : {}", id);
        Optional<CargoEvent> cargoEvent = cargoEventRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(cargoEvent);
    }

    /**
     * {@code DELETE  /cargo-events/:id} : delete the "id" cargoEvent.
     *
     * @param id the id of the cargoEvent to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCargoEvent(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete CargoEvent : {}", id);
        cargoEventRepository.deleteById(id);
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
