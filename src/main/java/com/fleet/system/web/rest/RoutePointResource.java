package com.fleet.system.web.rest;

import com.fleet.system.domain.RoutePoint;
import com.fleet.system.repository.RoutePointRepository;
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
 * REST controller for managing {@link com.fleet.system.domain.RoutePoint}.
 */
@RestController
@RequestMapping("/api/route-points")
@Transactional
public class RoutePointResource {

    private static final Logger LOG = LoggerFactory.getLogger(RoutePointResource.class);

    private static final String ENTITY_NAME = "routePoint";

    @Value("${jhipster.clientApp.name:fleetSystem}")
    private String applicationName;

    private final RoutePointRepository routePointRepository;

    public RoutePointResource(RoutePointRepository routePointRepository) {
        this.routePointRepository = routePointRepository;
    }

    /**
     * {@code POST  /route-points} : Create a new routePoint.
     *
     * @param routePoint the routePoint to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new routePoint, or with status {@code 400 (Bad Request)} if the routePoint has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<RoutePoint> createRoutePoint(@Valid @RequestBody RoutePoint routePoint) throws URISyntaxException {
        LOG.debug("REST request to save RoutePoint : {}", routePoint);
        if (routePoint.getId() != null) {
            throw new BadRequestAlertException("A new routePoint cannot already have an ID", ENTITY_NAME, "idexists");
        }
        routePoint = routePointRepository.save(routePoint);
        return ResponseEntity.created(new URI("/api/route-points/" + routePoint.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, routePoint.getId().toString()))
            .body(routePoint);
    }

    /**
     * {@code PUT  /route-points/:id} : Updates an existing routePoint.
     *
     * @param id the id of the routePoint to save.
     * @param routePoint the routePoint to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated routePoint,
     * or with status {@code 400 (Bad Request)} if the routePoint is not valid,
     * or with status {@code 500 (Internal Server Error)} if the routePoint couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<RoutePoint> updateRoutePoint(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody RoutePoint routePoint
    ) throws URISyntaxException {
        LOG.debug("REST request to update RoutePoint : {}, {}", id, routePoint);
        if (routePoint.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, routePoint.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!routePointRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        routePoint = routePointRepository.save(routePoint);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, routePoint.getId().toString()))
            .body(routePoint);
    }

    /**
     * {@code PATCH  /route-points/:id} : Partial updates given fields of an existing routePoint, field will ignore if it is null
     *
     * @param id the id of the routePoint to save.
     * @param routePoint the routePoint to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated routePoint,
     * or with status {@code 400 (Bad Request)} if the routePoint is not valid,
     * or with status {@code 404 (Not Found)} if the routePoint is not found,
     * or with status {@code 500 (Internal Server Error)} if the routePoint couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<RoutePoint> partialUpdateRoutePoint(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody RoutePoint routePoint
    ) throws URISyntaxException {
        LOG.debug("REST request to partial update RoutePoint partially : {}, {}", id, routePoint);
        if (routePoint.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, routePoint.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!routePointRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<RoutePoint> result = routePointRepository
            .findById(routePoint.getId())
            .map(existingRoutePoint -> {
                updateIfPresent(existingRoutePoint::setSequence, routePoint.getSequence());
                updateIfPresent(existingRoutePoint::setLatitude, routePoint.getLatitude());
                updateIfPresent(existingRoutePoint::setLongitude, routePoint.getLongitude());
                updateIfPresent(existingRoutePoint::setExpectedArrivalTime, routePoint.getExpectedArrivalTime());

                return existingRoutePoint;
            })
            .map(routePointRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, routePoint.getId().toString())
        );
    }

    /**
     * {@code GET  /route-points} : get all the Route Points.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Route Points in body.
     */
    @GetMapping("")
    public List<RoutePoint> getAllRoutePoints() {
        LOG.debug("REST request to get all RoutePoints");
        return routePointRepository.findAll();
    }

    /**
     * {@code GET  /route-points/:id} : get the "id" routePoint.
     *
     * @param id the id of the routePoint to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the routePoint, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<RoutePoint> getRoutePoint(@PathVariable("id") Long id) {
        LOG.debug("REST request to get RoutePoint : {}", id);
        Optional<RoutePoint> routePoint = routePointRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(routePoint);
    }

    /**
     * {@code DELETE  /route-points/:id} : delete the "id" routePoint.
     *
     * @param id the id of the routePoint to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRoutePoint(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete RoutePoint : {}", id);
        routePointRepository.deleteById(id);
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
