package com.fleet.system.web.rest;

import static com.fleet.system.domain.TrackingDataAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.TrackingData;
import com.fleet.system.repository.TrackingDataRepository;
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
 * Integration tests for the {@link TrackingDataResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class TrackingDataResourceIT {

    private static final Instant DEFAULT_TIMESTAMP = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_TIMESTAMP = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final Double DEFAULT_LATITUDE = 1D;
    private static final Double UPDATED_LATITUDE = 2D;

    private static final Double DEFAULT_LONGITUDE = 1D;
    private static final Double UPDATED_LONGITUDE = 2D;

    private static final Double DEFAULT_SPEED = 1D;
    private static final Double UPDATED_SPEED = 2D;

    private static final Double DEFAULT_HEADING = 1D;
    private static final Double UPDATED_HEADING = 2D;

    private static final Boolean DEFAULT_IGNITION_ON = false;
    private static final Boolean UPDATED_IGNITION_ON = true;

    private static final Double DEFAULT_ODOMETER = 1D;
    private static final Double UPDATED_ODOMETER = 2D;

    private static final String ENTITY_API_URL = "/api/tracking-data";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private TrackingDataRepository trackingDataRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restTrackingDataMockMvc;

    private TrackingData trackingData;

    private TrackingData insertedTrackingData;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static TrackingData createEntity() {
        return new TrackingData()
            .timestamp(DEFAULT_TIMESTAMP)
            .latitude(DEFAULT_LATITUDE)
            .longitude(DEFAULT_LONGITUDE)
            .speed(DEFAULT_SPEED)
            .heading(DEFAULT_HEADING)
            .ignitionOn(DEFAULT_IGNITION_ON)
            .odometer(DEFAULT_ODOMETER);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static TrackingData createUpdatedEntity() {
        return new TrackingData()
            .timestamp(UPDATED_TIMESTAMP)
            .latitude(UPDATED_LATITUDE)
            .longitude(UPDATED_LONGITUDE)
            .speed(UPDATED_SPEED)
            .heading(UPDATED_HEADING)
            .ignitionOn(UPDATED_IGNITION_ON)
            .odometer(UPDATED_ODOMETER);
    }

    @BeforeEach
    void initTest() {
        trackingData = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedTrackingData != null) {
            trackingDataRepository.delete(insertedTrackingData);
            insertedTrackingData = null;
        }
    }

    @Test
    @Transactional
    void createTrackingData() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the TrackingData
        var returnedTrackingData = om.readValue(
            restTrackingDataMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trackingData)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            TrackingData.class
        );

        // Validate the TrackingData in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertTrackingDataUpdatableFieldsEquals(returnedTrackingData, getPersistedTrackingData(returnedTrackingData));

        insertedTrackingData = returnedTrackingData;
    }

    @Test
    @Transactional
    void createTrackingDataWithExistingId() throws Exception {
        // Create the TrackingData with an existing ID
        trackingData.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restTrackingDataMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trackingData)))
            .andExpect(status().isBadRequest());

        // Validate the TrackingData in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkTimestampIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        trackingData.setTimestamp(null);

        // Create the TrackingData, which fails.

        restTrackingDataMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trackingData)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkLatitudeIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        trackingData.setLatitude(null);

        // Create the TrackingData, which fails.

        restTrackingDataMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trackingData)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkLongitudeIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        trackingData.setLongitude(null);

        // Create the TrackingData, which fails.

        restTrackingDataMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trackingData)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllTrackingDatas() throws Exception {
        // Initialize the database
        insertedTrackingData = trackingDataRepository.saveAndFlush(trackingData);

        // Get all the trackingDataList
        restTrackingDataMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(trackingData.getId().intValue())))
            .andExpect(jsonPath("$.[*].timestamp").value(hasItem(DEFAULT_TIMESTAMP.toString())))
            .andExpect(jsonPath("$.[*].latitude").value(hasItem(DEFAULT_LATITUDE)))
            .andExpect(jsonPath("$.[*].longitude").value(hasItem(DEFAULT_LONGITUDE)))
            .andExpect(jsonPath("$.[*].speed").value(hasItem(DEFAULT_SPEED)))
            .andExpect(jsonPath("$.[*].heading").value(hasItem(DEFAULT_HEADING)))
            .andExpect(jsonPath("$.[*].ignitionOn").value(hasItem(DEFAULT_IGNITION_ON)))
            .andExpect(jsonPath("$.[*].odometer").value(hasItem(DEFAULT_ODOMETER)));
    }

    @Test
    @Transactional
    void getTrackingData() throws Exception {
        // Initialize the database
        insertedTrackingData = trackingDataRepository.saveAndFlush(trackingData);

        // Get the trackingData
        restTrackingDataMockMvc
            .perform(get(ENTITY_API_URL_ID, trackingData.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(trackingData.getId().intValue()))
            .andExpect(jsonPath("$.timestamp").value(DEFAULT_TIMESTAMP.toString()))
            .andExpect(jsonPath("$.latitude").value(DEFAULT_LATITUDE))
            .andExpect(jsonPath("$.longitude").value(DEFAULT_LONGITUDE))
            .andExpect(jsonPath("$.speed").value(DEFAULT_SPEED))
            .andExpect(jsonPath("$.heading").value(DEFAULT_HEADING))
            .andExpect(jsonPath("$.ignitionOn").value(DEFAULT_IGNITION_ON))
            .andExpect(jsonPath("$.odometer").value(DEFAULT_ODOMETER));
    }

    @Test
    @Transactional
    void getNonExistingTrackingData() throws Exception {
        // Get the trackingData
        restTrackingDataMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingTrackingData() throws Exception {
        // Initialize the database
        insertedTrackingData = trackingDataRepository.saveAndFlush(trackingData);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the trackingData
        TrackingData updatedTrackingData = trackingDataRepository.findById(trackingData.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedTrackingData are not directly saved in db
        em.detach(updatedTrackingData);
        updatedTrackingData
            .timestamp(UPDATED_TIMESTAMP)
            .latitude(UPDATED_LATITUDE)
            .longitude(UPDATED_LONGITUDE)
            .speed(UPDATED_SPEED)
            .heading(UPDATED_HEADING)
            .ignitionOn(UPDATED_IGNITION_ON)
            .odometer(UPDATED_ODOMETER);

        restTrackingDataMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedTrackingData.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedTrackingData))
            )
            .andExpect(status().isOk());

        // Validate the TrackingData in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedTrackingDataToMatchAllProperties(updatedTrackingData);
    }

    @Test
    @Transactional
    void putNonExistingTrackingData() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trackingData.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restTrackingDataMockMvc
            .perform(
                put(ENTITY_API_URL_ID, trackingData.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(trackingData))
            )
            .andExpect(status().isBadRequest());

        // Validate the TrackingData in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchTrackingData() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trackingData.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTrackingDataMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(trackingData))
            )
            .andExpect(status().isBadRequest());

        // Validate the TrackingData in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamTrackingData() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trackingData.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTrackingDataMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(trackingData)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the TrackingData in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateTrackingDataWithPatch() throws Exception {
        // Initialize the database
        insertedTrackingData = trackingDataRepository.saveAndFlush(trackingData);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the trackingData using partial update
        TrackingData partialUpdatedTrackingData = new TrackingData();
        partialUpdatedTrackingData.setId(trackingData.getId());

        partialUpdatedTrackingData.timestamp(UPDATED_TIMESTAMP).speed(UPDATED_SPEED);

        restTrackingDataMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedTrackingData.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedTrackingData))
            )
            .andExpect(status().isOk());

        // Validate the TrackingData in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertTrackingDataUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedTrackingData, trackingData),
            getPersistedTrackingData(trackingData)
        );
    }

    @Test
    @Transactional
    void fullUpdateTrackingDataWithPatch() throws Exception {
        // Initialize the database
        insertedTrackingData = trackingDataRepository.saveAndFlush(trackingData);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the trackingData using partial update
        TrackingData partialUpdatedTrackingData = new TrackingData();
        partialUpdatedTrackingData.setId(trackingData.getId());

        partialUpdatedTrackingData
            .timestamp(UPDATED_TIMESTAMP)
            .latitude(UPDATED_LATITUDE)
            .longitude(UPDATED_LONGITUDE)
            .speed(UPDATED_SPEED)
            .heading(UPDATED_HEADING)
            .ignitionOn(UPDATED_IGNITION_ON)
            .odometer(UPDATED_ODOMETER);

        restTrackingDataMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedTrackingData.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedTrackingData))
            )
            .andExpect(status().isOk());

        // Validate the TrackingData in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertTrackingDataUpdatableFieldsEquals(partialUpdatedTrackingData, getPersistedTrackingData(partialUpdatedTrackingData));
    }

    @Test
    @Transactional
    void patchNonExistingTrackingData() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trackingData.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restTrackingDataMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, trackingData.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(trackingData))
            )
            .andExpect(status().isBadRequest());

        // Validate the TrackingData in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchTrackingData() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trackingData.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTrackingDataMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(trackingData))
            )
            .andExpect(status().isBadRequest());

        // Validate the TrackingData in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamTrackingData() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        trackingData.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTrackingDataMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(trackingData)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the TrackingData in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteTrackingData() throws Exception {
        // Initialize the database
        insertedTrackingData = trackingDataRepository.saveAndFlush(trackingData);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the trackingData
        restTrackingDataMockMvc
            .perform(delete(ENTITY_API_URL_ID, trackingData.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return trackingDataRepository.count();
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

    protected TrackingData getPersistedTrackingData(TrackingData trackingData) {
        return trackingDataRepository.findById(trackingData.getId()).orElseThrow();
    }

    protected void assertPersistedTrackingDataToMatchAllProperties(TrackingData expectedTrackingData) {
        assertTrackingDataAllPropertiesEquals(expectedTrackingData, getPersistedTrackingData(expectedTrackingData));
    }

    protected void assertPersistedTrackingDataToMatchUpdatableProperties(TrackingData expectedTrackingData) {
        assertTrackingDataAllUpdatablePropertiesEquals(expectedTrackingData, getPersistedTrackingData(expectedTrackingData));
    }
}
