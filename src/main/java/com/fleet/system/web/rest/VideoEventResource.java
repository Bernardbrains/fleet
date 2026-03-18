package com.fleet.system.web.rest;

import com.fleet.system.domain.VideoEvent;
import com.fleet.system.repository.VideoEventRepository;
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
 * REST controller for managing {@link com.fleet.system.domain.VideoEvent}.
 */
@RestController
@RequestMapping("/api/video-events")
@Transactional
public class VideoEventResource {

    private static final Logger LOG = LoggerFactory.getLogger(VideoEventResource.class);

    private static final String ENTITY_NAME = "videoEvent";

    @Value("${jhipster.clientApp.name:fleetSystem}")
    private String applicationName;

    private final VideoEventRepository videoEventRepository;

    public VideoEventResource(VideoEventRepository videoEventRepository) {
        this.videoEventRepository = videoEventRepository;
    }

    /**
     * {@code POST  /video-events} : Create a new videoEvent.
     *
     * @param videoEvent the videoEvent to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new videoEvent, or with status {@code 400 (Bad Request)} if the videoEvent has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<VideoEvent> createVideoEvent(@Valid @RequestBody VideoEvent videoEvent) throws URISyntaxException {
        LOG.debug("REST request to save VideoEvent : {}", videoEvent);
        if (videoEvent.getId() != null) {
            throw new BadRequestAlertException("A new videoEvent cannot already have an ID", ENTITY_NAME, "idexists");
        }
        videoEvent = videoEventRepository.save(videoEvent);
        return ResponseEntity.created(new URI("/api/video-events/" + videoEvent.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, videoEvent.getId().toString()))
            .body(videoEvent);
    }

    /**
     * {@code PUT  /video-events/:id} : Updates an existing videoEvent.
     *
     * @param id the id of the videoEvent to save.
     * @param videoEvent the videoEvent to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated videoEvent,
     * or with status {@code 400 (Bad Request)} if the videoEvent is not valid,
     * or with status {@code 500 (Internal Server Error)} if the videoEvent couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<VideoEvent> updateVideoEvent(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody VideoEvent videoEvent
    ) throws URISyntaxException {
        LOG.debug("REST request to update VideoEvent : {}, {}", id, videoEvent);
        if (videoEvent.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, videoEvent.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!videoEventRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        videoEvent = videoEventRepository.save(videoEvent);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, videoEvent.getId().toString()))
            .body(videoEvent);
    }

    /**
     * {@code PATCH  /video-events/:id} : Partial updates given fields of an existing videoEvent, field will ignore if it is null
     *
     * @param id the id of the videoEvent to save.
     * @param videoEvent the videoEvent to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated videoEvent,
     * or with status {@code 400 (Bad Request)} if the videoEvent is not valid,
     * or with status {@code 404 (Not Found)} if the videoEvent is not found,
     * or with status {@code 500 (Internal Server Error)} if the videoEvent couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<VideoEvent> partialUpdateVideoEvent(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody VideoEvent videoEvent
    ) throws URISyntaxException {
        LOG.debug("REST request to partial update VideoEvent partially : {}, {}", id, videoEvent);
        if (videoEvent.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, videoEvent.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!videoEventRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<VideoEvent> result = videoEventRepository
            .findById(videoEvent.getId())
            .map(existingVideoEvent -> {
                updateIfPresent(existingVideoEvent::setTimestamp, videoEvent.getTimestamp());
                updateIfPresent(existingVideoEvent::setEventType, videoEvent.getEventType());
                updateIfPresent(existingVideoEvent::setVideoUrl, videoEvent.getVideoUrl());
                updateIfPresent(existingVideoEvent::setSnapshotUrl, videoEvent.getSnapshotUrl());

                return existingVideoEvent;
            })
            .map(videoEventRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, videoEvent.getId().toString())
        );
    }

    /**
     * {@code GET  /video-events} : get all the Video Events.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Video Events in body.
     */
    @GetMapping("")
    public List<VideoEvent> getAllVideoEvents() {
        LOG.debug("REST request to get all VideoEvents");
        return videoEventRepository.findAll();
    }

    /**
     * {@code GET  /video-events/:id} : get the "id" videoEvent.
     *
     * @param id the id of the videoEvent to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the videoEvent, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<VideoEvent> getVideoEvent(@PathVariable("id") Long id) {
        LOG.debug("REST request to get VideoEvent : {}", id);
        Optional<VideoEvent> videoEvent = videoEventRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(videoEvent);
    }

    /**
     * {@code DELETE  /video-events/:id} : delete the "id" videoEvent.
     *
     * @param id the id of the videoEvent to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVideoEvent(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete VideoEvent : {}", id);
        videoEventRepository.deleteById(id);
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
