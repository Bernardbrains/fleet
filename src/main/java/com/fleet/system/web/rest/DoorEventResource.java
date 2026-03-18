package com.fleet.system.web.rest;

import com.fleet.system.domain.DoorEvent;
import com.fleet.system.repository.DoorEventRepository;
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
 * REST controller for managing {@link com.fleet.system.domain.DoorEvent}.
 */
@RestController
@RequestMapping("/api/door-events")
@Transactional
public class DoorEventResource {

    private static final Logger LOG = LoggerFactory.getLogger(DoorEventResource.class);

    private static final String ENTITY_NAME = "doorEvent";

    @Value("${jhipster.clientApp.name:fleetSystem}")
    private String applicationName;

    private final DoorEventRepository doorEventRepository;

    public DoorEventResource(DoorEventRepository doorEventRepository) {
        this.doorEventRepository = doorEventRepository;
    }

    /**
     * {@code POST  /door-events} : Create a new doorEvent.
     *
     * @param doorEvent the doorEvent to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new doorEvent, or with status {@code 400 (Bad Request)} if the doorEvent has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<DoorEvent> createDoorEvent(@Valid @RequestBody DoorEvent doorEvent) throws URISyntaxException {
        LOG.debug("REST request to save DoorEvent : {}", doorEvent);
        if (doorEvent.getId() != null) {
            throw new BadRequestAlertException("A new doorEvent cannot already have an ID", ENTITY_NAME, "idexists");
        }
        doorEvent = doorEventRepository.save(doorEvent);
        return ResponseEntity.created(new URI("/api/door-events/" + doorEvent.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, doorEvent.getId().toString()))
            .body(doorEvent);
    }

    /**
     * {@code PUT  /door-events/:id} : Updates an existing doorEvent.
     *
     * @param id the id of the doorEvent to save.
     * @param doorEvent the doorEvent to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated doorEvent,
     * or with status {@code 400 (Bad Request)} if the doorEvent is not valid,
     * or with status {@code 500 (Internal Server Error)} if the doorEvent couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<DoorEvent> updateDoorEvent(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody DoorEvent doorEvent
    ) throws URISyntaxException {
        LOG.debug("REST request to update DoorEvent : {}, {}", id, doorEvent);
        if (doorEvent.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, doorEvent.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!doorEventRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        doorEvent = doorEventRepository.save(doorEvent);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, doorEvent.getId().toString()))
            .body(doorEvent);
    }

    /**
     * {@code PATCH  /door-events/:id} : Partial updates given fields of an existing doorEvent, field will ignore if it is null
     *
     * @param id the id of the doorEvent to save.
     * @param doorEvent the doorEvent to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated doorEvent,
     * or with status {@code 400 (Bad Request)} if the doorEvent is not valid,
     * or with status {@code 404 (Not Found)} if the doorEvent is not found,
     * or with status {@code 500 (Internal Server Error)} if the doorEvent couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<DoorEvent> partialUpdateDoorEvent(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody DoorEvent doorEvent
    ) throws URISyntaxException {
        LOG.debug("REST request to partial update DoorEvent partially : {}, {}", id, doorEvent);
        if (doorEvent.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, doorEvent.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!doorEventRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<DoorEvent> result = doorEventRepository
            .findById(doorEvent.getId())
            .map(existingDoorEvent -> {
                updateIfPresent(existingDoorEvent::setTimestamp, doorEvent.getTimestamp());
                updateIfPresent(existingDoorEvent::setDoorOpen, doorEvent.getDoorOpen());
                updateIfPresent(existingDoorEvent::setLocation, doorEvent.getLocation());

                return existingDoorEvent;
            })
            .map(doorEventRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, doorEvent.getId().toString())
        );
    }

    /**
     * {@code GET  /door-events} : get all the Door Events.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Door Events in body.
     */
    @GetMapping("")
    public List<DoorEvent> getAllDoorEvents() {
        LOG.debug("REST request to get all DoorEvents");
        return doorEventRepository.findAll();
    }

    /**
     * {@code GET  /door-events/:id} : get the "id" doorEvent.
     *
     * @param id the id of the doorEvent to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the doorEvent, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<DoorEvent> getDoorEvent(@PathVariable("id") Long id) {
        LOG.debug("REST request to get DoorEvent : {}", id);
        Optional<DoorEvent> doorEvent = doorEventRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(doorEvent);
    }

    /**
     * {@code DELETE  /door-events/:id} : delete the "id" doorEvent.
     *
     * @param id the id of the doorEvent to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDoorEvent(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete DoorEvent : {}", id);
        doorEventRepository.deleteById(id);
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
