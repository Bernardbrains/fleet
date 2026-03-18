package com.fleet.system.web.rest;

import static com.fleet.system.domain.FuelLogAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.FuelLog;
import com.fleet.system.repository.FuelLogRepository;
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
 * Integration tests for the {@link FuelLogResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class FuelLogResourceIT {

    private static final Instant DEFAULT_TIMESTAMP = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_TIMESTAMP = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final Double DEFAULT_LITERS = 1D;
    private static final Double UPDATED_LITERS = 2D;

    private static final Double DEFAULT_COST = 1D;
    private static final Double UPDATED_COST = 2D;

    private static final Double DEFAULT_ODOMETER = 1D;
    private static final Double UPDATED_ODOMETER = 2D;

    private static final String DEFAULT_LOCATION = "AAAAAAAAAA";
    private static final String UPDATED_LOCATION = "BBBBBBBBBB";

    private static final String ENTITY_API_URL = "/api/fuel-logs";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private FuelLogRepository fuelLogRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restFuelLogMockMvc;

    private FuelLog fuelLog;

    private FuelLog insertedFuelLog;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static FuelLog createEntity() {
        return new FuelLog()
            .timestamp(DEFAULT_TIMESTAMP)
            .liters(DEFAULT_LITERS)
            .cost(DEFAULT_COST)
            .odometer(DEFAULT_ODOMETER)
            .location(DEFAULT_LOCATION);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static FuelLog createUpdatedEntity() {
        return new FuelLog()
            .timestamp(UPDATED_TIMESTAMP)
            .liters(UPDATED_LITERS)
            .cost(UPDATED_COST)
            .odometer(UPDATED_ODOMETER)
            .location(UPDATED_LOCATION);
    }

    @BeforeEach
    void initTest() {
        fuelLog = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedFuelLog != null) {
            fuelLogRepository.delete(insertedFuelLog);
            insertedFuelLog = null;
        }
    }

    @Test
    @Transactional
    void createFuelLog() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the FuelLog
        var returnedFuelLog = om.readValue(
            restFuelLogMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(fuelLog)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            FuelLog.class
        );

        // Validate the FuelLog in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertFuelLogUpdatableFieldsEquals(returnedFuelLog, getPersistedFuelLog(returnedFuelLog));

        insertedFuelLog = returnedFuelLog;
    }

    @Test
    @Transactional
    void createFuelLogWithExistingId() throws Exception {
        // Create the FuelLog with an existing ID
        fuelLog.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restFuelLogMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(fuelLog)))
            .andExpect(status().isBadRequest());

        // Validate the FuelLog in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkTimestampIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        fuelLog.setTimestamp(null);

        // Create the FuelLog, which fails.

        restFuelLogMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(fuelLog)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkLitersIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        fuelLog.setLiters(null);

        // Create the FuelLog, which fails.

        restFuelLogMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(fuelLog)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllFuelLogs() throws Exception {
        // Initialize the database
        insertedFuelLog = fuelLogRepository.saveAndFlush(fuelLog);

        // Get all the fuelLogList
        restFuelLogMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(fuelLog.getId().intValue())))
            .andExpect(jsonPath("$.[*].timestamp").value(hasItem(DEFAULT_TIMESTAMP.toString())))
            .andExpect(jsonPath("$.[*].liters").value(hasItem(DEFAULT_LITERS)))
            .andExpect(jsonPath("$.[*].cost").value(hasItem(DEFAULT_COST)))
            .andExpect(jsonPath("$.[*].odometer").value(hasItem(DEFAULT_ODOMETER)))
            .andExpect(jsonPath("$.[*].location").value(hasItem(DEFAULT_LOCATION)));
    }

    @Test
    @Transactional
    void getFuelLog() throws Exception {
        // Initialize the database
        insertedFuelLog = fuelLogRepository.saveAndFlush(fuelLog);

        // Get the fuelLog
        restFuelLogMockMvc
            .perform(get(ENTITY_API_URL_ID, fuelLog.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(fuelLog.getId().intValue()))
            .andExpect(jsonPath("$.timestamp").value(DEFAULT_TIMESTAMP.toString()))
            .andExpect(jsonPath("$.liters").value(DEFAULT_LITERS))
            .andExpect(jsonPath("$.cost").value(DEFAULT_COST))
            .andExpect(jsonPath("$.odometer").value(DEFAULT_ODOMETER))
            .andExpect(jsonPath("$.location").value(DEFAULT_LOCATION));
    }

    @Test
    @Transactional
    void getNonExistingFuelLog() throws Exception {
        // Get the fuelLog
        restFuelLogMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingFuelLog() throws Exception {
        // Initialize the database
        insertedFuelLog = fuelLogRepository.saveAndFlush(fuelLog);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the fuelLog
        FuelLog updatedFuelLog = fuelLogRepository.findById(fuelLog.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedFuelLog are not directly saved in db
        em.detach(updatedFuelLog);
        updatedFuelLog
            .timestamp(UPDATED_TIMESTAMP)
            .liters(UPDATED_LITERS)
            .cost(UPDATED_COST)
            .odometer(UPDATED_ODOMETER)
            .location(UPDATED_LOCATION);

        restFuelLogMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedFuelLog.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedFuelLog))
            )
            .andExpect(status().isOk());

        // Validate the FuelLog in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedFuelLogToMatchAllProperties(updatedFuelLog);
    }

    @Test
    @Transactional
    void putNonExistingFuelLog() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        fuelLog.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restFuelLogMockMvc
            .perform(put(ENTITY_API_URL_ID, fuelLog.getId()).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(fuelLog)))
            .andExpect(status().isBadRequest());

        // Validate the FuelLog in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchFuelLog() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        fuelLog.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restFuelLogMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(fuelLog))
            )
            .andExpect(status().isBadRequest());

        // Validate the FuelLog in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamFuelLog() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        fuelLog.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restFuelLogMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(fuelLog)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the FuelLog in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateFuelLogWithPatch() throws Exception {
        // Initialize the database
        insertedFuelLog = fuelLogRepository.saveAndFlush(fuelLog);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the fuelLog using partial update
        FuelLog partialUpdatedFuelLog = new FuelLog();
        partialUpdatedFuelLog.setId(fuelLog.getId());

        partialUpdatedFuelLog.timestamp(UPDATED_TIMESTAMP).liters(UPDATED_LITERS).odometer(UPDATED_ODOMETER);

        restFuelLogMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedFuelLog.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedFuelLog))
            )
            .andExpect(status().isOk());

        // Validate the FuelLog in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertFuelLogUpdatableFieldsEquals(createUpdateProxyForBean(partialUpdatedFuelLog, fuelLog), getPersistedFuelLog(fuelLog));
    }

    @Test
    @Transactional
    void fullUpdateFuelLogWithPatch() throws Exception {
        // Initialize the database
        insertedFuelLog = fuelLogRepository.saveAndFlush(fuelLog);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the fuelLog using partial update
        FuelLog partialUpdatedFuelLog = new FuelLog();
        partialUpdatedFuelLog.setId(fuelLog.getId());

        partialUpdatedFuelLog
            .timestamp(UPDATED_TIMESTAMP)
            .liters(UPDATED_LITERS)
            .cost(UPDATED_COST)
            .odometer(UPDATED_ODOMETER)
            .location(UPDATED_LOCATION);

        restFuelLogMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedFuelLog.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedFuelLog))
            )
            .andExpect(status().isOk());

        // Validate the FuelLog in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertFuelLogUpdatableFieldsEquals(partialUpdatedFuelLog, getPersistedFuelLog(partialUpdatedFuelLog));
    }

    @Test
    @Transactional
    void patchNonExistingFuelLog() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        fuelLog.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restFuelLogMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, fuelLog.getId()).contentType("application/merge-patch+json").content(om.writeValueAsBytes(fuelLog))
            )
            .andExpect(status().isBadRequest());

        // Validate the FuelLog in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchFuelLog() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        fuelLog.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restFuelLogMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(fuelLog))
            )
            .andExpect(status().isBadRequest());

        // Validate the FuelLog in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamFuelLog() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        fuelLog.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restFuelLogMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(fuelLog)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the FuelLog in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteFuelLog() throws Exception {
        // Initialize the database
        insertedFuelLog = fuelLogRepository.saveAndFlush(fuelLog);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the fuelLog
        restFuelLogMockMvc
            .perform(delete(ENTITY_API_URL_ID, fuelLog.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return fuelLogRepository.count();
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

    protected FuelLog getPersistedFuelLog(FuelLog fuelLog) {
        return fuelLogRepository.findById(fuelLog.getId()).orElseThrow();
    }

    protected void assertPersistedFuelLogToMatchAllProperties(FuelLog expectedFuelLog) {
        assertFuelLogAllPropertiesEquals(expectedFuelLog, getPersistedFuelLog(expectedFuelLog));
    }

    protected void assertPersistedFuelLogToMatchUpdatableProperties(FuelLog expectedFuelLog) {
        assertFuelLogAllUpdatablePropertiesEquals(expectedFuelLog, getPersistedFuelLog(expectedFuelLog));
    }
}
