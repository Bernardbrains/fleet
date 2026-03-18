package com.fleet.system.web.rest;

import static com.fleet.system.domain.VehicleStateAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.VehicleState;
import com.fleet.system.repository.VehicleStateRepository;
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
 * Integration tests for the {@link VehicleStateResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class VehicleStateResourceIT {

    private static final Instant DEFAULT_TIMESTAMP = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_TIMESTAMP = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final Double DEFAULT_FUEL_LEVEL = 1D;
    private static final Double UPDATED_FUEL_LEVEL = 2D;

    private static final Boolean DEFAULT_ENGINE_STATUS = false;
    private static final Boolean UPDATED_ENGINE_STATUS = true;

    private static final Double DEFAULT_MILEAGE = 1D;
    private static final Double UPDATED_MILEAGE = 2D;

    private static final Double DEFAULT_TEMPERATURE = 1D;
    private static final Double UPDATED_TEMPERATURE = 2D;

    private static final String ENTITY_API_URL = "/api/vehicle-states";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private VehicleStateRepository vehicleStateRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restVehicleStateMockMvc;

    private VehicleState vehicleState;

    private VehicleState insertedVehicleState;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static VehicleState createEntity() {
        return new VehicleState()
            .timestamp(DEFAULT_TIMESTAMP)
            .fuelLevel(DEFAULT_FUEL_LEVEL)
            .engineStatus(DEFAULT_ENGINE_STATUS)
            .mileage(DEFAULT_MILEAGE)
            .temperature(DEFAULT_TEMPERATURE);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static VehicleState createUpdatedEntity() {
        return new VehicleState()
            .timestamp(UPDATED_TIMESTAMP)
            .fuelLevel(UPDATED_FUEL_LEVEL)
            .engineStatus(UPDATED_ENGINE_STATUS)
            .mileage(UPDATED_MILEAGE)
            .temperature(UPDATED_TEMPERATURE);
    }

    @BeforeEach
    void initTest() {
        vehicleState = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedVehicleState != null) {
            vehicleStateRepository.delete(insertedVehicleState);
            insertedVehicleState = null;
        }
    }

    @Test
    @Transactional
    void createVehicleState() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the VehicleState
        var returnedVehicleState = om.readValue(
            restVehicleStateMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(vehicleState)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            VehicleState.class
        );

        // Validate the VehicleState in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertVehicleStateUpdatableFieldsEquals(returnedVehicleState, getPersistedVehicleState(returnedVehicleState));

        insertedVehicleState = returnedVehicleState;
    }

    @Test
    @Transactional
    void createVehicleStateWithExistingId() throws Exception {
        // Create the VehicleState with an existing ID
        vehicleState.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restVehicleStateMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(vehicleState)))
            .andExpect(status().isBadRequest());

        // Validate the VehicleState in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkTimestampIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        vehicleState.setTimestamp(null);

        // Create the VehicleState, which fails.

        restVehicleStateMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(vehicleState)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllVehicleStates() throws Exception {
        // Initialize the database
        insertedVehicleState = vehicleStateRepository.saveAndFlush(vehicleState);

        // Get all the vehicleStateList
        restVehicleStateMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(vehicleState.getId().intValue())))
            .andExpect(jsonPath("$.[*].timestamp").value(hasItem(DEFAULT_TIMESTAMP.toString())))
            .andExpect(jsonPath("$.[*].fuelLevel").value(hasItem(DEFAULT_FUEL_LEVEL)))
            .andExpect(jsonPath("$.[*].engineStatus").value(hasItem(DEFAULT_ENGINE_STATUS)))
            .andExpect(jsonPath("$.[*].mileage").value(hasItem(DEFAULT_MILEAGE)))
            .andExpect(jsonPath("$.[*].temperature").value(hasItem(DEFAULT_TEMPERATURE)));
    }

    @Test
    @Transactional
    void getVehicleState() throws Exception {
        // Initialize the database
        insertedVehicleState = vehicleStateRepository.saveAndFlush(vehicleState);

        // Get the vehicleState
        restVehicleStateMockMvc
            .perform(get(ENTITY_API_URL_ID, vehicleState.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(vehicleState.getId().intValue()))
            .andExpect(jsonPath("$.timestamp").value(DEFAULT_TIMESTAMP.toString()))
            .andExpect(jsonPath("$.fuelLevel").value(DEFAULT_FUEL_LEVEL))
            .andExpect(jsonPath("$.engineStatus").value(DEFAULT_ENGINE_STATUS))
            .andExpect(jsonPath("$.mileage").value(DEFAULT_MILEAGE))
            .andExpect(jsonPath("$.temperature").value(DEFAULT_TEMPERATURE));
    }

    @Test
    @Transactional
    void getNonExistingVehicleState() throws Exception {
        // Get the vehicleState
        restVehicleStateMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingVehicleState() throws Exception {
        // Initialize the database
        insertedVehicleState = vehicleStateRepository.saveAndFlush(vehicleState);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the vehicleState
        VehicleState updatedVehicleState = vehicleStateRepository.findById(vehicleState.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedVehicleState are not directly saved in db
        em.detach(updatedVehicleState);
        updatedVehicleState
            .timestamp(UPDATED_TIMESTAMP)
            .fuelLevel(UPDATED_FUEL_LEVEL)
            .engineStatus(UPDATED_ENGINE_STATUS)
            .mileage(UPDATED_MILEAGE)
            .temperature(UPDATED_TEMPERATURE);

        restVehicleStateMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedVehicleState.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedVehicleState))
            )
            .andExpect(status().isOk());

        // Validate the VehicleState in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedVehicleStateToMatchAllProperties(updatedVehicleState);
    }

    @Test
    @Transactional
    void putNonExistingVehicleState() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        vehicleState.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restVehicleStateMockMvc
            .perform(
                put(ENTITY_API_URL_ID, vehicleState.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(vehicleState))
            )
            .andExpect(status().isBadRequest());

        // Validate the VehicleState in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchVehicleState() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        vehicleState.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restVehicleStateMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(vehicleState))
            )
            .andExpect(status().isBadRequest());

        // Validate the VehicleState in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamVehicleState() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        vehicleState.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restVehicleStateMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(vehicleState)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the VehicleState in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateVehicleStateWithPatch() throws Exception {
        // Initialize the database
        insertedVehicleState = vehicleStateRepository.saveAndFlush(vehicleState);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the vehicleState using partial update
        VehicleState partialUpdatedVehicleState = new VehicleState();
        partialUpdatedVehicleState.setId(vehicleState.getId());

        partialUpdatedVehicleState.timestamp(UPDATED_TIMESTAMP).fuelLevel(UPDATED_FUEL_LEVEL);

        restVehicleStateMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedVehicleState.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedVehicleState))
            )
            .andExpect(status().isOk());

        // Validate the VehicleState in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertVehicleStateUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedVehicleState, vehicleState),
            getPersistedVehicleState(vehicleState)
        );
    }

    @Test
    @Transactional
    void fullUpdateVehicleStateWithPatch() throws Exception {
        // Initialize the database
        insertedVehicleState = vehicleStateRepository.saveAndFlush(vehicleState);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the vehicleState using partial update
        VehicleState partialUpdatedVehicleState = new VehicleState();
        partialUpdatedVehicleState.setId(vehicleState.getId());

        partialUpdatedVehicleState
            .timestamp(UPDATED_TIMESTAMP)
            .fuelLevel(UPDATED_FUEL_LEVEL)
            .engineStatus(UPDATED_ENGINE_STATUS)
            .mileage(UPDATED_MILEAGE)
            .temperature(UPDATED_TEMPERATURE);

        restVehicleStateMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedVehicleState.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedVehicleState))
            )
            .andExpect(status().isOk());

        // Validate the VehicleState in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertVehicleStateUpdatableFieldsEquals(partialUpdatedVehicleState, getPersistedVehicleState(partialUpdatedVehicleState));
    }

    @Test
    @Transactional
    void patchNonExistingVehicleState() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        vehicleState.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restVehicleStateMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, vehicleState.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(vehicleState))
            )
            .andExpect(status().isBadRequest());

        // Validate the VehicleState in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchVehicleState() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        vehicleState.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restVehicleStateMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(vehicleState))
            )
            .andExpect(status().isBadRequest());

        // Validate the VehicleState in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamVehicleState() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        vehicleState.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restVehicleStateMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(vehicleState)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the VehicleState in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteVehicleState() throws Exception {
        // Initialize the database
        insertedVehicleState = vehicleStateRepository.saveAndFlush(vehicleState);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the vehicleState
        restVehicleStateMockMvc
            .perform(delete(ENTITY_API_URL_ID, vehicleState.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return vehicleStateRepository.count();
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

    protected VehicleState getPersistedVehicleState(VehicleState vehicleState) {
        return vehicleStateRepository.findById(vehicleState.getId()).orElseThrow();
    }

    protected void assertPersistedVehicleStateToMatchAllProperties(VehicleState expectedVehicleState) {
        assertVehicleStateAllPropertiesEquals(expectedVehicleState, getPersistedVehicleState(expectedVehicleState));
    }

    protected void assertPersistedVehicleStateToMatchUpdatableProperties(VehicleState expectedVehicleState) {
        assertVehicleStateAllUpdatablePropertiesEquals(expectedVehicleState, getPersistedVehicleState(expectedVehicleState));
    }
}
