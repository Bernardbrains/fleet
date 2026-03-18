package com.fleet.system.web.rest;

import static com.fleet.system.domain.TripAnalysisAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.TripAnalysis;
import com.fleet.system.repository.TripAnalysisRepository;
import jakarta.persistence.EntityManager;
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
 * Integration tests for the {@link TripAnalysisResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class TripAnalysisResourceIT {

    private static final Double DEFAULT_DEVIATION_DISTANCE = 1D;
    private static final Double UPDATED_DEVIATION_DISTANCE = 2D;

    private static final Double DEFAULT_DEVIATION_TIME = 1D;
    private static final Double UPDATED_DEVIATION_TIME = 2D;

    private static final Double DEFAULT_EFFICIENCY_SCORE = 1D;
    private static final Double UPDATED_EFFICIENCY_SCORE = 2D;

    private static final Double DEFAULT_FUEL_EFFICIENCY = 1D;
    private static final Double UPDATED_FUEL_EFFICIENCY = 2D;

    private static final Double DEFAULT_RISK_SCORE = 1D;
    private static final Double UPDATED_RISK_SCORE = 2D;

    private static final Double DEFAULT_EXPECTED_VS_ACTUAL_SCORE = 1D;
    private static final Double UPDATED_EXPECTED_VS_ACTUAL_SCORE = 2D;

    private static final String ENTITY_API_URL = "/api/trip-analyses";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private TripAnalysisRepository tripAnalysisRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restTripAnalysisMockMvc;

    private TripAnalysis tripAnalysis;

    private TripAnalysis insertedTripAnalysis;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static TripAnalysis createEntity() {
        return new TripAnalysis()
            .deviationDistance(DEFAULT_DEVIATION_DISTANCE)
            .deviationTime(DEFAULT_DEVIATION_TIME)
            .efficiencyScore(DEFAULT_EFFICIENCY_SCORE)
            .fuelEfficiency(DEFAULT_FUEL_EFFICIENCY)
            .riskScore(DEFAULT_RISK_SCORE)
            .expectedVsActualScore(DEFAULT_EXPECTED_VS_ACTUAL_SCORE);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static TripAnalysis createUpdatedEntity() {
        return new TripAnalysis()
            .deviationDistance(UPDATED_DEVIATION_DISTANCE)
            .deviationTime(UPDATED_DEVIATION_TIME)
            .efficiencyScore(UPDATED_EFFICIENCY_SCORE)
            .fuelEfficiency(UPDATED_FUEL_EFFICIENCY)
            .riskScore(UPDATED_RISK_SCORE)
            .expectedVsActualScore(UPDATED_EXPECTED_VS_ACTUAL_SCORE);
    }

    @BeforeEach
    void initTest() {
        tripAnalysis = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedTripAnalysis != null) {
            tripAnalysisRepository.delete(insertedTripAnalysis);
            insertedTripAnalysis = null;
        }
    }

    @Test
    @Transactional
    void createTripAnalysis() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the TripAnalysis
        var returnedTripAnalysis = om.readValue(
            restTripAnalysisMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(tripAnalysis)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            TripAnalysis.class
        );

        // Validate the TripAnalysis in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertTripAnalysisUpdatableFieldsEquals(returnedTripAnalysis, getPersistedTripAnalysis(returnedTripAnalysis));

        insertedTripAnalysis = returnedTripAnalysis;
    }

    @Test
    @Transactional
    void createTripAnalysisWithExistingId() throws Exception {
        // Create the TripAnalysis with an existing ID
        tripAnalysis.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restTripAnalysisMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(tripAnalysis)))
            .andExpect(status().isBadRequest());

        // Validate the TripAnalysis in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void getAllTripAnalyses() throws Exception {
        // Initialize the database
        insertedTripAnalysis = tripAnalysisRepository.saveAndFlush(tripAnalysis);

        // Get all the tripAnalysisList
        restTripAnalysisMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(tripAnalysis.getId().intValue())))
            .andExpect(jsonPath("$.[*].deviationDistance").value(hasItem(DEFAULT_DEVIATION_DISTANCE)))
            .andExpect(jsonPath("$.[*].deviationTime").value(hasItem(DEFAULT_DEVIATION_TIME)))
            .andExpect(jsonPath("$.[*].efficiencyScore").value(hasItem(DEFAULT_EFFICIENCY_SCORE)))
            .andExpect(jsonPath("$.[*].fuelEfficiency").value(hasItem(DEFAULT_FUEL_EFFICIENCY)))
            .andExpect(jsonPath("$.[*].riskScore").value(hasItem(DEFAULT_RISK_SCORE)))
            .andExpect(jsonPath("$.[*].expectedVsActualScore").value(hasItem(DEFAULT_EXPECTED_VS_ACTUAL_SCORE)));
    }

    @Test
    @Transactional
    void getTripAnalysis() throws Exception {
        // Initialize the database
        insertedTripAnalysis = tripAnalysisRepository.saveAndFlush(tripAnalysis);

        // Get the tripAnalysis
        restTripAnalysisMockMvc
            .perform(get(ENTITY_API_URL_ID, tripAnalysis.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(tripAnalysis.getId().intValue()))
            .andExpect(jsonPath("$.deviationDistance").value(DEFAULT_DEVIATION_DISTANCE))
            .andExpect(jsonPath("$.deviationTime").value(DEFAULT_DEVIATION_TIME))
            .andExpect(jsonPath("$.efficiencyScore").value(DEFAULT_EFFICIENCY_SCORE))
            .andExpect(jsonPath("$.fuelEfficiency").value(DEFAULT_FUEL_EFFICIENCY))
            .andExpect(jsonPath("$.riskScore").value(DEFAULT_RISK_SCORE))
            .andExpect(jsonPath("$.expectedVsActualScore").value(DEFAULT_EXPECTED_VS_ACTUAL_SCORE));
    }

    @Test
    @Transactional
    void getNonExistingTripAnalysis() throws Exception {
        // Get the tripAnalysis
        restTripAnalysisMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingTripAnalysis() throws Exception {
        // Initialize the database
        insertedTripAnalysis = tripAnalysisRepository.saveAndFlush(tripAnalysis);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the tripAnalysis
        TripAnalysis updatedTripAnalysis = tripAnalysisRepository.findById(tripAnalysis.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedTripAnalysis are not directly saved in db
        em.detach(updatedTripAnalysis);
        updatedTripAnalysis
            .deviationDistance(UPDATED_DEVIATION_DISTANCE)
            .deviationTime(UPDATED_DEVIATION_TIME)
            .efficiencyScore(UPDATED_EFFICIENCY_SCORE)
            .fuelEfficiency(UPDATED_FUEL_EFFICIENCY)
            .riskScore(UPDATED_RISK_SCORE)
            .expectedVsActualScore(UPDATED_EXPECTED_VS_ACTUAL_SCORE);

        restTripAnalysisMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedTripAnalysis.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedTripAnalysis))
            )
            .andExpect(status().isOk());

        // Validate the TripAnalysis in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedTripAnalysisToMatchAllProperties(updatedTripAnalysis);
    }

    @Test
    @Transactional
    void putNonExistingTripAnalysis() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        tripAnalysis.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restTripAnalysisMockMvc
            .perform(
                put(ENTITY_API_URL_ID, tripAnalysis.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(tripAnalysis))
            )
            .andExpect(status().isBadRequest());

        // Validate the TripAnalysis in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchTripAnalysis() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        tripAnalysis.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTripAnalysisMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(tripAnalysis))
            )
            .andExpect(status().isBadRequest());

        // Validate the TripAnalysis in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamTripAnalysis() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        tripAnalysis.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTripAnalysisMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(tripAnalysis)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the TripAnalysis in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateTripAnalysisWithPatch() throws Exception {
        // Initialize the database
        insertedTripAnalysis = tripAnalysisRepository.saveAndFlush(tripAnalysis);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the tripAnalysis using partial update
        TripAnalysis partialUpdatedTripAnalysis = new TripAnalysis();
        partialUpdatedTripAnalysis.setId(tripAnalysis.getId());

        partialUpdatedTripAnalysis.deviationDistance(UPDATED_DEVIATION_DISTANCE).riskScore(UPDATED_RISK_SCORE);

        restTripAnalysisMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedTripAnalysis.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedTripAnalysis))
            )
            .andExpect(status().isOk());

        // Validate the TripAnalysis in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertTripAnalysisUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedTripAnalysis, tripAnalysis),
            getPersistedTripAnalysis(tripAnalysis)
        );
    }

    @Test
    @Transactional
    void fullUpdateTripAnalysisWithPatch() throws Exception {
        // Initialize the database
        insertedTripAnalysis = tripAnalysisRepository.saveAndFlush(tripAnalysis);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the tripAnalysis using partial update
        TripAnalysis partialUpdatedTripAnalysis = new TripAnalysis();
        partialUpdatedTripAnalysis.setId(tripAnalysis.getId());

        partialUpdatedTripAnalysis
            .deviationDistance(UPDATED_DEVIATION_DISTANCE)
            .deviationTime(UPDATED_DEVIATION_TIME)
            .efficiencyScore(UPDATED_EFFICIENCY_SCORE)
            .fuelEfficiency(UPDATED_FUEL_EFFICIENCY)
            .riskScore(UPDATED_RISK_SCORE)
            .expectedVsActualScore(UPDATED_EXPECTED_VS_ACTUAL_SCORE);

        restTripAnalysisMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedTripAnalysis.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedTripAnalysis))
            )
            .andExpect(status().isOk());

        // Validate the TripAnalysis in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertTripAnalysisUpdatableFieldsEquals(partialUpdatedTripAnalysis, getPersistedTripAnalysis(partialUpdatedTripAnalysis));
    }

    @Test
    @Transactional
    void patchNonExistingTripAnalysis() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        tripAnalysis.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restTripAnalysisMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, tripAnalysis.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(tripAnalysis))
            )
            .andExpect(status().isBadRequest());

        // Validate the TripAnalysis in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchTripAnalysis() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        tripAnalysis.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTripAnalysisMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(tripAnalysis))
            )
            .andExpect(status().isBadRequest());

        // Validate the TripAnalysis in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamTripAnalysis() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        tripAnalysis.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restTripAnalysisMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(tripAnalysis)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the TripAnalysis in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteTripAnalysis() throws Exception {
        // Initialize the database
        insertedTripAnalysis = tripAnalysisRepository.saveAndFlush(tripAnalysis);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the tripAnalysis
        restTripAnalysisMockMvc
            .perform(delete(ENTITY_API_URL_ID, tripAnalysis.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return tripAnalysisRepository.count();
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

    protected TripAnalysis getPersistedTripAnalysis(TripAnalysis tripAnalysis) {
        return tripAnalysisRepository.findById(tripAnalysis.getId()).orElseThrow();
    }

    protected void assertPersistedTripAnalysisToMatchAllProperties(TripAnalysis expectedTripAnalysis) {
        assertTripAnalysisAllPropertiesEquals(expectedTripAnalysis, getPersistedTripAnalysis(expectedTripAnalysis));
    }

    protected void assertPersistedTripAnalysisToMatchUpdatableProperties(TripAnalysis expectedTripAnalysis) {
        assertTripAnalysisAllUpdatablePropertiesEquals(expectedTripAnalysis, getPersistedTripAnalysis(expectedTripAnalysis));
    }
}
