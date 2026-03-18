package com.fleet.system.web.rest;

import static com.fleet.system.domain.CargoEventAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.CargoEvent;
import com.fleet.system.repository.CargoEventRepository;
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
 * Integration tests for the {@link CargoEventResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class CargoEventResourceIT {

    private static final Instant DEFAULT_TIMESTAMP = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_TIMESTAMP = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final String DEFAULT_TYPE = "AAAAAAAAAA";
    private static final String UPDATED_TYPE = "BBBBBBBBBB";

    private static final Double DEFAULT_QUANTITY_CHANGE = 1D;
    private static final Double UPDATED_QUANTITY_CHANGE = 2D;

    private static final String DEFAULT_LOCATION = "AAAAAAAAAA";
    private static final String UPDATED_LOCATION = "BBBBBBBBBB";

    private static final String ENTITY_API_URL = "/api/cargo-events";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private CargoEventRepository cargoEventRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restCargoEventMockMvc;

    private CargoEvent cargoEvent;

    private CargoEvent insertedCargoEvent;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static CargoEvent createEntity() {
        return new CargoEvent()
            .timestamp(DEFAULT_TIMESTAMP)
            .type(DEFAULT_TYPE)
            .quantityChange(DEFAULT_QUANTITY_CHANGE)
            .location(DEFAULT_LOCATION);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static CargoEvent createUpdatedEntity() {
        return new CargoEvent()
            .timestamp(UPDATED_TIMESTAMP)
            .type(UPDATED_TYPE)
            .quantityChange(UPDATED_QUANTITY_CHANGE)
            .location(UPDATED_LOCATION);
    }

    @BeforeEach
    void initTest() {
        cargoEvent = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedCargoEvent != null) {
            cargoEventRepository.delete(insertedCargoEvent);
            insertedCargoEvent = null;
        }
    }

    @Test
    @Transactional
    void createCargoEvent() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the CargoEvent
        var returnedCargoEvent = om.readValue(
            restCargoEventMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargoEvent)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            CargoEvent.class
        );

        // Validate the CargoEvent in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertCargoEventUpdatableFieldsEquals(returnedCargoEvent, getPersistedCargoEvent(returnedCargoEvent));

        insertedCargoEvent = returnedCargoEvent;
    }

    @Test
    @Transactional
    void createCargoEventWithExistingId() throws Exception {
        // Create the CargoEvent with an existing ID
        cargoEvent.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restCargoEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargoEvent)))
            .andExpect(status().isBadRequest());

        // Validate the CargoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkTimestampIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        cargoEvent.setTimestamp(null);

        // Create the CargoEvent, which fails.

        restCargoEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargoEvent)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkTypeIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        cargoEvent.setType(null);

        // Create the CargoEvent, which fails.

        restCargoEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargoEvent)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllCargoEvents() throws Exception {
        // Initialize the database
        insertedCargoEvent = cargoEventRepository.saveAndFlush(cargoEvent);

        // Get all the cargoEventList
        restCargoEventMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(cargoEvent.getId().intValue())))
            .andExpect(jsonPath("$.[*].timestamp").value(hasItem(DEFAULT_TIMESTAMP.toString())))
            .andExpect(jsonPath("$.[*].type").value(hasItem(DEFAULT_TYPE)))
            .andExpect(jsonPath("$.[*].quantityChange").value(hasItem(DEFAULT_QUANTITY_CHANGE)))
            .andExpect(jsonPath("$.[*].location").value(hasItem(DEFAULT_LOCATION)));
    }

    @Test
    @Transactional
    void getCargoEvent() throws Exception {
        // Initialize the database
        insertedCargoEvent = cargoEventRepository.saveAndFlush(cargoEvent);

        // Get the cargoEvent
        restCargoEventMockMvc
            .perform(get(ENTITY_API_URL_ID, cargoEvent.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(cargoEvent.getId().intValue()))
            .andExpect(jsonPath("$.timestamp").value(DEFAULT_TIMESTAMP.toString()))
            .andExpect(jsonPath("$.type").value(DEFAULT_TYPE))
            .andExpect(jsonPath("$.quantityChange").value(DEFAULT_QUANTITY_CHANGE))
            .andExpect(jsonPath("$.location").value(DEFAULT_LOCATION));
    }

    @Test
    @Transactional
    void getNonExistingCargoEvent() throws Exception {
        // Get the cargoEvent
        restCargoEventMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingCargoEvent() throws Exception {
        // Initialize the database
        insertedCargoEvent = cargoEventRepository.saveAndFlush(cargoEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the cargoEvent
        CargoEvent updatedCargoEvent = cargoEventRepository.findById(cargoEvent.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedCargoEvent are not directly saved in db
        em.detach(updatedCargoEvent);
        updatedCargoEvent
            .timestamp(UPDATED_TIMESTAMP)
            .type(UPDATED_TYPE)
            .quantityChange(UPDATED_QUANTITY_CHANGE)
            .location(UPDATED_LOCATION);

        restCargoEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedCargoEvent.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedCargoEvent))
            )
            .andExpect(status().isOk());

        // Validate the CargoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedCargoEventToMatchAllProperties(updatedCargoEvent);
    }

    @Test
    @Transactional
    void putNonExistingCargoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargoEvent.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restCargoEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, cargoEvent.getId()).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargoEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the CargoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchCargoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargoEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCargoEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(cargoEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the CargoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamCargoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargoEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCargoEventMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargoEvent)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the CargoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateCargoEventWithPatch() throws Exception {
        // Initialize the database
        insertedCargoEvent = cargoEventRepository.saveAndFlush(cargoEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the cargoEvent using partial update
        CargoEvent partialUpdatedCargoEvent = new CargoEvent();
        partialUpdatedCargoEvent.setId(cargoEvent.getId());

        partialUpdatedCargoEvent.timestamp(UPDATED_TIMESTAMP).location(UPDATED_LOCATION);

        restCargoEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedCargoEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedCargoEvent))
            )
            .andExpect(status().isOk());

        // Validate the CargoEvent in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertCargoEventUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedCargoEvent, cargoEvent),
            getPersistedCargoEvent(cargoEvent)
        );
    }

    @Test
    @Transactional
    void fullUpdateCargoEventWithPatch() throws Exception {
        // Initialize the database
        insertedCargoEvent = cargoEventRepository.saveAndFlush(cargoEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the cargoEvent using partial update
        CargoEvent partialUpdatedCargoEvent = new CargoEvent();
        partialUpdatedCargoEvent.setId(cargoEvent.getId());

        partialUpdatedCargoEvent
            .timestamp(UPDATED_TIMESTAMP)
            .type(UPDATED_TYPE)
            .quantityChange(UPDATED_QUANTITY_CHANGE)
            .location(UPDATED_LOCATION);

        restCargoEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedCargoEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedCargoEvent))
            )
            .andExpect(status().isOk());

        // Validate the CargoEvent in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertCargoEventUpdatableFieldsEquals(partialUpdatedCargoEvent, getPersistedCargoEvent(partialUpdatedCargoEvent));
    }

    @Test
    @Transactional
    void patchNonExistingCargoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargoEvent.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restCargoEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, cargoEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(cargoEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the CargoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchCargoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargoEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCargoEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(cargoEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the CargoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamCargoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargoEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCargoEventMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(cargoEvent)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the CargoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteCargoEvent() throws Exception {
        // Initialize the database
        insertedCargoEvent = cargoEventRepository.saveAndFlush(cargoEvent);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the cargoEvent
        restCargoEventMockMvc
            .perform(delete(ENTITY_API_URL_ID, cargoEvent.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return cargoEventRepository.count();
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

    protected CargoEvent getPersistedCargoEvent(CargoEvent cargoEvent) {
        return cargoEventRepository.findById(cargoEvent.getId()).orElseThrow();
    }

    protected void assertPersistedCargoEventToMatchAllProperties(CargoEvent expectedCargoEvent) {
        assertCargoEventAllPropertiesEquals(expectedCargoEvent, getPersistedCargoEvent(expectedCargoEvent));
    }

    protected void assertPersistedCargoEventToMatchUpdatableProperties(CargoEvent expectedCargoEvent) {
        assertCargoEventAllUpdatablePropertiesEquals(expectedCargoEvent, getPersistedCargoEvent(expectedCargoEvent));
    }
}
