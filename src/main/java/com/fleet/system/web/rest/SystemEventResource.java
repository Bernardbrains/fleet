package com.fleet.system.web.rest;

import com.fleet.system.domain.SystemEvent;
import com.fleet.system.repository.SystemEventRepository;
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
 * REST controller for managing {@link com.fleet.system.domain.SystemEvent}.
 */
@RestController
@RequestMapping("/api/system-events")
@Transactional
public class SystemEventResource {

    private static final Logger LOG = LoggerFactory.getLogger(SystemEventResource.class);

    private static final String ENTITY_NAME = "systemEvent";

    @Value("${jhipster.clientApp.name:fleetSystem}")
    private String applicationName;

    private final SystemEventRepository systemEventRepository;

    public SystemEventResource(SystemEventRepository systemEventRepository) {
        this.systemEventRepository = systemEventRepository;
    }

    /**
     * {@code POST  /system-events} : Create a new systemEvent.
     *
     * @param systemEvent the systemEvent to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new systemEvent, or with status {@code 400 (Bad Request)} if the systemEvent has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<SystemEvent> createSystemEvent(@Valid @RequestBody SystemEvent systemEvent) throws URISyntaxException {
        LOG.debug("REST request to save SystemEvent : {}", systemEvent);
        if (systemEvent.getId() != null) {
            throw new BadRequestAlertException("A new systemEvent cannot already have an ID", ENTITY_NAME, "idexists");
        }
        systemEvent = systemEventRepository.save(systemEvent);
        return ResponseEntity.created(new URI("/api/system-events/" + systemEvent.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, systemEvent.getId().toString()))
            .body(systemEvent);
    }

    /**
     * {@code PUT  /system-events/:id} : Updates an existing systemEvent.
     *
     * @param id the id of the systemEvent to save.
     * @param systemEvent the systemEvent to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated systemEvent,
     * or with status {@code 400 (Bad Request)} if the systemEvent is not valid,
     * or with status {@code 500 (Internal Server Error)} if the systemEvent couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<SystemEvent> updateSystemEvent(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody SystemEvent systemEvent
    ) throws URISyntaxException {
        LOG.debug("REST request to update SystemEvent : {}, {}", id, systemEvent);
        if (systemEvent.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, systemEvent.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!systemEventRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        systemEvent = systemEventRepository.save(systemEvent);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, systemEvent.getId().toString()))
            .body(systemEvent);
    }

    /**
     * {@code PATCH  /system-events/:id} : Partial updates given fields of an existing systemEvent, field will ignore if it is null
     *
     * @param id the id of the systemEvent to save.
     * @param systemEvent the systemEvent to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated systemEvent,
     * or with status {@code 400 (Bad Request)} if the systemEvent is not valid,
     * or with status {@code 404 (Not Found)} if the systemEvent is not found,
     * or with status {@code 500 (Internal Server Error)} if the systemEvent couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<SystemEvent> partialUpdateSystemEvent(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody SystemEvent systemEvent
    ) throws URISyntaxException {
        LOG.debug("REST request to partial update SystemEvent partially : {}, {}", id, systemEvent);
        if (systemEvent.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, systemEvent.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!systemEventRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<SystemEvent> result = systemEventRepository
            .findById(systemEvent.getId())
            .map(existingSystemEvent -> {
                updateIfPresent(existingSystemEvent::setEventType, systemEvent.getEventType());
                updateIfPresent(existingSystemEvent::setSourceType, systemEvent.getSourceType());
                updateIfPresent(existingSystemEvent::setSourceId, systemEvent.getSourceId());
                updateIfPresent(existingSystemEvent::setTimestamp, systemEvent.getTimestamp());
                updateIfPresent(existingSystemEvent::setDescription, systemEvent.getDescription());
                updateIfPresent(existingSystemEvent::setSeverity, systemEvent.getSeverity());

                return existingSystemEvent;
            })
            .map(systemEventRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, systemEvent.getId().toString())
        );
    }

    /**
     * {@code GET  /system-events} : get all the System Events.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of System Events in body.
     */
    @GetMapping("")
    public List<SystemEvent> getAllSystemEvents() {
        LOG.debug("REST request to get all SystemEvents");
        return systemEventRepository.findAll();
    }

    /**
     * {@code GET  /system-events/:id} : get the "id" systemEvent.
     *
     * @param id the id of the systemEvent to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the systemEvent, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<SystemEvent> getSystemEvent(@PathVariable("id") Long id) {
        LOG.debug("REST request to get SystemEvent : {}", id);
        Optional<SystemEvent> systemEvent = systemEventRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(systemEvent);
    }

    /**
     * {@code DELETE  /system-events/:id} : delete the "id" systemEvent.
     *
     * @param id the id of the systemEvent to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSystemEvent(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete SystemEvent : {}", id);
        systemEventRepository.deleteById(id);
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
