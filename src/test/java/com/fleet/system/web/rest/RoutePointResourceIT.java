package com.fleet.system.web.rest;

import static com.fleet.system.domain.RoutePointAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.RoutePoint;
import com.fleet.system.repository.RoutePointRepository;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/**
 * Integration tests for the {@link RoutePointResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class RoutePointResourceIT {

    private static final Integer DEFAULT_SEQUENCE = 1;
    private static final Integer UPDATED_SEQUENCE = 2;

    private static final Double DEFAULT_LATITUDE = 1D;
    private static final Double UPDATED_LATITUDE = 2D;

    private static final Double DEFAULT_LONGITUDE = 1D;
    private static final Double UPDATED_LONGITUDE = 2D;

    private static final Instant DEFAULT_EXPECTED_ARRIVAL_TIME = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_EXPECTED_ARRIVAL_TIME = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final String ENTITY_API_URL = "/api/route-points";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private RoutePointRepository routePointRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restRoutePointMockMvc;

    private RoutePoint routePoint;

    private RoutePoint insertedRoutePoint;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static RoutePoint createEntity() {
        return new RoutePoint()
            .sequence(DEFAULT_SEQUENCE)
            .latitude(DEFAULT_LATITUDE)
            .longitude(DEFAULT_LONGITUDE)
            .expectedArrivalTime(DEFAULT_EXPECTED_ARRIVAL_TIME);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static RoutePoint createUpdatedEntity() {
        return new RoutePoint()
            .sequence(UPDATED_SEQUENCE)
            .latitude(UPDATED_LATITUDE)
            .longitude(UPDATED_LONGITUDE)
            .expectedArrivalTime(UPDATED_EXPECTED_ARRIVAL_TIME);
    }

    @BeforeEach
    void initTest() {
        routePoint = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedRoutePoint != null) {
            routePointRepository.delete(insertedRoutePoint);
            insertedRoutePoint = null;
        }
    }

    @Test
    @Transactional
    void createRoutePoint() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the RoutePoint
        var returnedRoutePoint = om.readValue(
            restRoutePointMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(routePoint)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            RoutePoint.class
        );

        // Validate the RoutePoint in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertRoutePointUpdatableFieldsEquals(returnedRoutePoint, getPersistedRoutePoint(returnedRoutePoint));

        insertedRoutePoint = returnedRoutePoint;
    }

    @Test
    @Transactional
    void createRoutePointWithExistingId() throws Exception {
        // Create the RoutePoint with an existing ID
        routePoint.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restRoutePointMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(routePoint)))
            .andExpect(status().isBadRequest());

        // Validate the RoutePoint in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkSequenceIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        routePoint.setSequence(null);

        // Create the RoutePoint, which fails.

        restRoutePointMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(routePoint)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkLatitudeIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        routePoint.setLatitude(null);

        // Create the RoutePoint, which fails.

        restRoutePointMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(routePoint)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkLongitudeIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        routePoint.setLongitude(null);

        // Create the RoutePoint, which fails.

        restRoutePointMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(routePoint)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllRoutePoints() throws Exception {
        // Initialize the database
        insertedRoutePoint = routePointRepository.saveAndFlush(routePoint);

        // Get all the routePointList
        restRoutePointMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(routePoint.getId().intValue())))
            .andExpect(jsonPath("$.[*].sequence").value(hasItem(DEFAULT_SEQUENCE)))
            .andExpect(jsonPath("$.[*].latitude").value(hasItem(DEFAULT_LATITUDE)))
            .andExpect(jsonPath("$.[*].longitude").value(hasItem(DEFAULT_LONGITUDE)))
            .andExpect(jsonPath("$.[*].expectedArrivalTime").value(hasItem(DEFAULT_EXPECTED_ARRIVAL_TIME.toString())));
    }

    @Test
    @Transactional
    void getRoutePoint() throws Exception {
        // Initialize the database
        insertedRoutePoint = routePointRepository.saveAndFlush(routePoint);

        // Get the routePoint
        restRoutePointMockMvc
            .perform(get(ENTITY_API_URL_ID, routePoint.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(routePoint.getId().intValue()))
            .andExpect(jsonPath("$.sequence").value(DEFAULT_SEQUENCE))
            .andExpect(jsonPath("$.latitude").value(DEFAULT_LATITUDE))
            .andExpect(jsonPath("$.longitude").value(DEFAULT_LONGITUDE))
            .andExpect(jsonPath("$.expectedArrivalTime").value(DEFAULT_EXPECTED_ARRIVAL_TIME.toString()));
    }

    @Test
    @Transactional
    void getNonExistingRoutePoint() throws Exception {
        // Get the routePoint
        restRoutePointMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingRoutePoint() throws Exception {
        // Initialize the database
        insertedRoutePoint = routePointRepository.saveAndFlush(routePoint);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the routePoint
        RoutePoint updatedRoutePoint = routePointRepository.findById(routePoint.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedRoutePoint are not directly saved in db
        em.detach(updatedRoutePoint);
        updatedRoutePoint
            .sequence(UPDATED_SEQUENCE)
            .latitude(UPDATED_LATITUDE)
            .longitude(UPDATED_LONGITUDE)
            .expectedArrivalTime(UPDATED_EXPECTED_ARRIVAL_TIME);

        restRoutePointMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedRoutePoint.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedRoutePoint))
            )
            .andExpect(status().isOk());

        // Validate the RoutePoint in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedRoutePointToMatchAllProperties(updatedRoutePoint);
    }

    @Test
    @Transactional
    void putNonExistingRoutePoint() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        routePoint.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restRoutePointMockMvc
            .perform(
                put(ENTITY_API_URL_ID, routePoint.getId()).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(routePoint))
            )
            .andExpect(status().isBadRequest());

        // Validate the RoutePoint in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchRoutePoint() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        routePoint.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restRoutePointMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(routePoint))
            )
            .andExpect(status().isBadRequest());

        // Validate the RoutePoint in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamRoutePoint() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        routePoint.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restRoutePointMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(routePoint)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the RoutePoint in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateRoutePointWithPatch() throws Exception {
        // Initialize the database
        insertedRoutePoint = routePointRepository.saveAndFlush(routePoint);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the routePoint using partial update
        RoutePoint partialUpdatedRoutePoint = new RoutePoint();
        partialUpdatedRoutePoint.setId(routePoint.getId());

        partialUpdatedRoutePoint.sequence(UPDATED_SEQUENCE).latitude(UPDATED_LATITUDE);

        restRoutePointMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedRoutePoint.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedRoutePoint))
            )
            .andExpect(status().isOk());

        // Validate the RoutePoint in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertRoutePointUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedRoutePoint, routePoint),
            getPersistedRoutePoint(routePoint)
        );
    }

    @Test
    @Transactional
    void fullUpdateRoutePointWithPatch() throws Exception {
        // Initialize the database
        insertedRoutePoint = routePointRepository.saveAndFlush(routePoint);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the routePoint using partial update
        RoutePoint partialUpdatedRoutePoint = new RoutePoint();
        partialUpdatedRoutePoint.setId(routePoint.getId());

        partialUpdatedRoutePoint
            .sequence(UPDATED_SEQUENCE)
            .latitude(UPDATED_LATITUDE)
            .longitude(UPDATED_LONGITUDE)
            .expectedArrivalTime(UPDATED_EXPECTED_ARRIVAL_TIME);

        restRoutePointMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedRoutePoint.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedRoutePoint))
            )
            .andExpect(status().isOk());

        // Validate the RoutePoint in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertRoutePointUpdatableFieldsEquals(partialUpdatedRoutePoint, getPersistedRoutePoint(partialUpdatedRoutePoint));
    }

    @Test
    @Transactional
    void patchNonExistingRoutePoint() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        routePoint.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restRoutePointMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, routePoint.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(routePoint))
            )
            .andExpect(status().isBadRequest());

        // Validate the RoutePoint in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchRoutePoint() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        routePoint.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restRoutePointMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(routePoint))
            )
            .andExpect(status().isBadRequest());

        // Validate the RoutePoint in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamRoutePoint() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        routePoint.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restRoutePointMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(routePoint)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the RoutePoint in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteRoutePoint() throws Exception {
        // Initialize the database
        insertedRoutePoint = routePointRepository.saveAndFlush(routePoint);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the routePoint
        restRoutePointMockMvc
            .perform(delete(ENTITY_API_URL_ID, routePoint.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return routePointRepository.count();
    }

    protected void assertIncrementedRepositoryCount(long countBefore) {
        assertThat(countBefore + 1).isEqualTo(getRepositoryCount());
    }

    protected void assertDecrementedRepositoryCount(long countBefore) {
        assertThat(countBefore - 1).isEqualTo(getRepositoryCount());
    }

    protected void assertSameRepositoryCount(long countBefore) {
        assertThat(countBefore).isEqualTo(getRepositoryCount());
    }

    protected RoutePoint getPersistedRoutePoint(RoutePoint routePoint) {
        return routePointRepository.findById(routePoint.getId()).orElseThrow();
    }

    protected void assertPersistedRoutePointToMatchAllProperties(RoutePoint expectedRoutePoint) {
        assertRoutePointAllPropertiesEquals(expectedRoutePoint, getPersistedRoutePoint(expectedRoutePoint));
    }

    protected void assertPersistedRoutePointToMatchUpdatableProperties(RoutePoint expectedRoutePoint) {
        assertRoutePointAllUpdatablePropertiesEquals(expectedRoutePoint, getPersistedRoutePoint(expectedRoutePoint));
    }
}
