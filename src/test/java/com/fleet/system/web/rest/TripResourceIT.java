package com.fleet.system.web.rest;

import static com.fleet.system.domain.TripAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.Trip;
import com.fleet.system.domain.enumeration.TripStatus;
import com.fleet.system.repository.TripRepository;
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
 * Integration tests for the {@link TripResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class TripResourceIT {

    private static final String DEFAULT_NAME = "AAAAAAAAAA";
    private static final String UPDATED_NAME = "BBBBBBBBBB";

    private static final String DEFAULT_ORIGIN = "AAAAAAAAAA";
    private static final String UPDATED_ORIGIN = "BBBBBBBBBB";

    private static final String DEFAULT_DESTINATION = "AAAAAAAAAA";
    private static final String UPDATED_DESTINATION = "BBBBBBBBBB";

    private static final Instant DEFAULT_PLANNED_START_TIME = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_PLANNED_START_TIME = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final Instant DEFAULT_PLANNED_END_TIME = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_PLANNED_END_TIME = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final Instant DEFAULT_ACTUAL_START_TIME = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_ACTUAL_START_TIME = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final Instant DEFAULT_ACTUAL_END_TIME = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_ACTUAL_END_TIME = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final Double DEFAULT_EXPECTED_DISTANCE = 1D;
    private static final Double UPDATED_EXPECTED_DISTANCE = 2D;

    private static final Double DEFAULT_ACTUAL_DISTANCE = 1D;
    private static final Double UPDATED_ACTUAL_DISTANCE = 2D;

    private static final Double DEFAULT_EXPECTED_DURATION = 1D;
    private static final Double UPDATED_EXPECTED_DURATION = 2D;

    private static final Double DEFAULT_ACTUAL_DURATION = 1D;
    private static final Double UPDATED_ACTUAL_DURATION = 2D;

    private static final TripStatus DEFAULT_STATUS = TripStatus.PLANNED;
    private static final TripStatus UPDATED_STATUS = TripStatus.STARTED;

    private static final String ENTITY_API_URL = "/api/trips";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restTripMockMvc;

    private Trip trip;

    private Trip insertedTrip;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Trip createEntity() {
        return new Trip()
            .name(DEFAULT_NAME)
            .origin(DEFAULT_ORIGIN)
            .destination(DEFAULT_DESTINATION)
            .plannedStartTime(DEFAULT_PLANNED_START_TIME)
            .plannedEndTime(DEFAULT_PLANNED_END_TIME)
            .actualStartTime(DEFAULT_ACTUAL_START_TIME)
            .actualEndTime(DEFAULT_ACTUAL_END_TIME)
            .expectedDistance(DEFAULT_EXPECTED_DISTANCE)
            .actualDistance(DEFAULT_ACTUAL_DISTANCE)
            .expectedDuration(DEFAULT_EXPECTED_DURATION)
            .actualDuration(DEFAULT_ACTUAL_DURATION)
            .status(DEFAULT_STATUS);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Trip createUpdatedEntity() {
        return new Trip()
            .name(UPDATED_NAME)
            .origin(UPDATED_ORIGIN)
            .destination(UPDATED_DESTINATION)
            .plannedStartTime(UPDATED_PLANNED_START_TIME)
            .plannedEndTime(UPDATED_PLANNED_END_TIME)
            .actualStartTime(UPDATED_ACTUAL_START_TIME)
            .actualEndTime(UPDATED_ACTUAL_END_TIME)
            .expectedDistance(UPDATED_EXPECTED_DISTANCE)
            .actualDistance(UPDATED_ACTUAL_DISTANCE)
            .expectedDuration(UPDATED_EXPECTED_DURATION)
            .actualDuration(UPDATED_ACTUAL_DURATION)
            .status(UPDATED_STATUS);
    }

    @BeforeEach
    void initTest() {
        trip = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedTrip != null) {
            tripRepository.delete(insertedTrip);
            insertedTrip = null;
        }
    }

    @Test
    @Transactional
    void createTrip() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the Trip
        var returnedTrip = om.readValue(
            restTripMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trip)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            Trip.class
        );

        // Validate the Trip in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertTripUpdatableFieldsEquals(returnedTrip, getPersistedTrip(returnedTrip));

        insertedTrip = returnedTrip;
    }

    @Test
    @Transactional
    void createTripWithExistingId() throws Exception {
        // Create the Trip with an existing ID
        trip.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restTripMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trip)))
            .andExpect(status().isBadRequest());

        // Validate the Trip in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkOriginIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        trip.setOrigin(null);

        // Create the Trip, which fails.

        restTripMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trip)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkDestinationIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        trip.setDestination(null);

        // Create the Trip, which fails.

        restTripMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trip)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllTrips() throws Exception {
        // Initialize the database
        insertedTrip = tripRepository.saveAndFlush(trip);

        // Get all the tripList
        restTripMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(trip.getId().intValue())))
            .andExpect(jsonPath("$.[*].name").value(hasItem(DEFAULT_NAME)))
            .andExpect(jsonPath("$.[*].origin").value(hasItem(DEFAULT_ORIGIN)))
            .andExpect(jsonPath("$.[*].destination").value(hasItem(DEFAULT_DESTINATION)))
            .andExpect(jsonPath("$.[*].plannedStartTime").value(hasItem(DEFAULT_PLANNED_START_TIME.toString())))
            .andExpect(jsonPath("$.[*].plannedEndTime").value(hasItem(DEFAULT_PLANNED_END_TIME.toString())))
            .andExpect(jsonPath("$.[*].actualStartTime").value(hasItem(DEFAULT_ACTUAL_START_TIME.toString())))
            .andExpect(jsonPath("$.[*].actualEndTime").value(hasItem(DEFAULT_ACTUAL_END_TIME.toString())))
            .andExpect(jsonPath("$.[*].expectedDistance").value(hasItem(DEFAULT_EXPECTED_DISTANCE)))
            .andExpect(jsonPath("$.[*].actualDistance").value(hasItem(DEFAULT_ACTUAL_DISTANCE)))
            .andExpect(jsonPath("$.[*].expectedDuration").value(hasItem(DEFAULT_EXPECTED_DURATION)))
            .andExpect(jsonPath("$.[*].actualDuration").value(hasItem(DEFAULT_ACTUAL_DURATION)))
            .andExpect(jsonPath("$.[*].status").value(hasItem(DEFAULT_STATUS.toString())));
    }

    @Test
    @Transactional
    void getTrip() throws Exception {
        // Initialize the database
        insertedTrip = tripRepository.saveAndFlush(trip);

        // Get the trip
        restTripMockMvc
            .perform(get(ENTITY_API_URL_ID, trip.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(trip.getId().intValue()))
            .andExpect(jsonPath("$.name").value(DEFAULT_NAME))
            .andExpect(jsonPath("$.origin").value(DEFAULT_ORIGIN))
            .andExpect(jsonPath("$.destination").value(DEFAULT_DESTINATION))
            .andExpect(jsonPath("$.plannedStartTime").value(DEFAULT_PLANNED_START_TIME.toString()))
            .andExpect(jsonPath("$.plannedEndTime").value(DEFAULT_PLANNED_END_TIME.toString()))
            .andExpect(jsonPath("$.actualStartTime").value(DEFAULT_ACTUAL_START_TIME.toString()))
            .andExpect(jsonPath("$.actualEndTime").value(DEFAULT_ACTUAL_END_TIME.toString()))
            .andExpect(jsonPath("$.expectedDistance").value(DEFAULT_EXPECTED_DISTANCE))
            .andExpect(jsonPath("$.actualDistance").value(DEFAULT_ACTUAL_DISTANCE))
            .andExpect(jsonPath("$.expectedDuration").value(DEFAULT_EXPECTED_DURATION))
            .andExpect(jsonPath("$.actualDuration").value(DEFAULT_ACTUAL_DURATION))
            .andExpect(jsonPath("$.status").value(DEFAULT_STATUS.toString()));
    }

    @Test
    @Transactional
    void getNonExistingTrip() throws Exception {
        // Get the trip
        restTripMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingTrip() throws Exception {
        // Initialize the database
        insertedTrip = tripRepository.saveAndFlush(trip);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the trip
        Trip updatedTrip = tripRepository.findById(trip.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedTrip are not directly saved in db
        em.detach(updatedTrip);
        updatedTrip
            .name(UPDATED_NAME)
            .origin(UPDATED_ORIGIN)
            .destination(UPDATED_DESTINATION)
            .plannedStartTime(UPDATED_PLANNED_START_TIME)
            .plannedEndTime(UPDATED_PLANNED_END_TIME)
            .actualStartTime(UPDATED_ACTUAL_START_TIME)
            .actualEndTime(UPDATED_ACTUAL_END_TIME)
            .expectedDistance(UPDATED_EXPECTED_DISTANCE)
            .actualDistance(UPDATED_ACTUAL_DISTANCE)
            .expectedDuration(UPDATED_EXPECTED_DURATION)
            .actualDuration(UPDATED_ACTUAL_DURATION)
            .status(UPDATED_STATUS);

        restTripMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedTrip.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedTrip))
            )
            .andExpect(status().isOk());

        // Validate the Trip in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedTripToMatchAllProperties(updatedTrip);
    }

    @Test
    @Transactional
    void putNonExistingTrip() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trip.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restTripMockMvc
            .perform(put(ENTITY_API_URL_ID, trip.getId()).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trip)))
            .andExpect(status().isBadRequest());

        // Validate the Trip in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchTrip() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trip.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTripMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(trip))
            )
            .andExpect(status().isBadRequest());

        // Validate the Trip in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamTrip() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trip.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTripMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trip)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Trip in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateTripWithPatch() throws Exception {
        // Initialize the database
        insertedTrip = tripRepository.saveAndFlush(trip);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the trip using partial update
        Trip partialUpdatedTrip = new Trip();
        partialUpdatedTrip.setId(trip.getId());

        partialUpdatedTrip
            .destination(UPDATED_DESTINATION)
            .actualDistance(UPDATED_ACTUAL_DISTANCE)
            .expectedDuration(UPDATED_EXPECTED_DURATION)
            .status(UPDATED_STATUS);

        restTripMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedTrip.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedTrip))
            )
            .andExpect(status().isOk());

        // Validate the Trip in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertTripUpdatableFieldsEquals(createUpdateProxyForBean(partialUpdatedTrip, trip), getPersistedTrip(trip));
    }

    @Test
    @Transactional
    void fullUpdateTripWithPatch() throws Exception {
        // Initialize the database
        insertedTrip = tripRepository.saveAndFlush(trip);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the trip using partial update
        Trip partialUpdatedTrip = new Trip();
        partialUpdatedTrip.setId(trip.getId());

        partialUpdatedTrip
            .name(UPDATED_NAME)
            .origin(UPDATED_ORIGIN)
            .destination(UPDATED_DESTINATION)
            .plannedStartTime(UPDATED_PLANNED_START_TIME)
            .plannedEndTime(UPDATED_PLANNED_END_TIME)
            .actualStartTime(UPDATED_ACTUAL_START_TIME)
            .actualEndTime(UPDATED_ACTUAL_END_TIME)
            .expectedDistance(UPDATED_EXPECTED_DISTANCE)
            .actualDistance(UPDATED_ACTUAL_DISTANCE)
            .expectedDuration(UPDATED_EXPECTED_DURATION)
            .actualDuration(UPDATED_ACTUAL_DURATION)
            .status(UPDATED_STATUS);

        restTripMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedTrip.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedTrip))
            )
            .andExpect(status().isOk());

        // Validate the Trip in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertTripUpdatableFieldsEquals(partialUpdatedTrip, getPersistedTrip(partialUpdatedTrip));
    }

    @Test
    @Transactional
    void patchNonExistingTrip() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trip.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restTripMockMvc
            .perform(patch(ENTITY_API_URL_ID, trip.getId()).contentType("application/merge-patch+json").content(om.writeValueAsBytes(trip)))
            .andExpect(status().isBadRequest());

        // Validate the Trip in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchTrip() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trip.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTripMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(trip))
            )
            .andExpect(status().isBadRequest());

        // Validate the Trip in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamTrip() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trip.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTripMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(trip)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Trip in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteTrip() throws Exception {
        // Initialize the database
        insertedTrip = tripRepository.saveAndFlush(trip);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the trip
        restTripMockMvc
            .perform(delete(ENTITY_API_URL_ID, trip.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return tripRepository.count();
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

    protected Trip getPersistedTrip(Trip trip) {
        return tripRepository.findById(trip.getId()).orElseThrow();
    }

    protected void assertPersistedTripToMatchAllProperties(Trip expectedTrip) {
        assertTripAllPropertiesEquals(expectedTrip, getPersistedTrip(expectedTrip));
    }

    protected void assertPersistedTripToMatchUpdatableProperties(Trip expectedTrip) {
        assertTripAllUpdatablePropertiesEquals(expectedTrip, getPersistedTrip(expectedTrip));
    }
}
