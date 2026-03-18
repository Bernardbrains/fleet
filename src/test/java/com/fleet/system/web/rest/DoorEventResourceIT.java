package com.fleet.system.web.rest;

import static com.fleet.system.domain.DoorEventAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.DoorEvent;
import com.fleet.system.repository.DoorEventRepository;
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
 * Integration tests for the {@link DoorEventResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class DoorEventResourceIT {

    private static final Instant DEFAULT_TIMESTAMP = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_TIMESTAMP = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final Boolean DEFAULT_DOOR_OPEN = false;
    private static final Boolean UPDATED_DOOR_OPEN = true;

    private static final String DEFAULT_LOCATION = "AAAAAAAAAA";
    private static final String UPDATED_LOCATION = "BBBBBBBBBB";

    private static final String ENTITY_API_URL = "/api/door-events";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private DoorEventRepository doorEventRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restDoorEventMockMvc;

    private DoorEvent doorEvent;

    private DoorEvent insertedDoorEvent;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static DoorEvent createEntity() {
        return new DoorEvent().timestamp(DEFAULT_TIMESTAMP).doorOpen(DEFAULT_DOOR_OPEN).location(DEFAULT_LOCATION);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static DoorEvent createUpdatedEntity() {
        return new DoorEvent().timestamp(UPDATED_TIMESTAMP).doorOpen(UPDATED_DOOR_OPEN).location(UPDATED_LOCATION);
    }

    @BeforeEach
    void initTest() {
        doorEvent = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedDoorEvent != null) {
            doorEventRepository.delete(insertedDoorEvent);
            insertedDoorEvent = null;
        }
    }

    @Test
    @Transactional
    void createDoorEvent() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the DoorEvent
        var returnedDoorEvent = om.readValue(
            restDoorEventMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(doorEvent)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            DoorEvent.class
        );

        // Validate the DoorEvent in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertDoorEventUpdatableFieldsEquals(returnedDoorEvent, getPersistedDoorEvent(returnedDoorEvent));

        insertedDoorEvent = returnedDoorEvent;
    }

    @Test
    @Transactional
    void createDoorEventWithExistingId() throws Exception {
        // Create the DoorEvent with an existing ID
        doorEvent.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restDoorEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(doorEvent)))
            .andExpect(status().isBadRequest());

        // Validate the DoorEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkTimestampIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        doorEvent.setTimestamp(null);

        // Create the DoorEvent, which fails.

        restDoorEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(doorEvent)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkDoorOpenIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        doorEvent.setDoorOpen(null);

        // Create the DoorEvent, which fails.

        restDoorEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(doorEvent)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllDoorEvents() throws Exception {
        // Initialize the database
        insertedDoorEvent = doorEventRepository.saveAndFlush(doorEvent);

        // Get all the doorEventList
        restDoorEventMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(doorEvent.getId().intValue())))
            .andExpect(jsonPath("$.[*].timestamp").value(hasItem(DEFAULT_TIMESTAMP.toString())))
            .andExpect(jsonPath("$.[*].doorOpen").value(hasItem(DEFAULT_DOOR_OPEN)))
            .andExpect(jsonPath("$.[*].location").value(hasItem(DEFAULT_LOCATION)));
    }

    @Test
    @Transactional
    void getDoorEvent() throws Exception {
        // Initialize the database
        insertedDoorEvent = doorEventRepository.saveAndFlush(doorEvent);

        // Get the doorEvent
        restDoorEventMockMvc
            .perform(get(ENTITY_API_URL_ID, doorEvent.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(doorEvent.getId().intValue()))
            .andExpect(jsonPath("$.timestamp").value(DEFAULT_TIMESTAMP.toString()))
            .andExpect(jsonPath("$.doorOpen").value(DEFAULT_DOOR_OPEN))
            .andExpect(jsonPath("$.location").value(DEFAULT_LOCATION));
    }

    @Test
    @Transactional
    void getNonExistingDoorEvent() throws Exception {
        // Get the doorEvent
        restDoorEventMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingDoorEvent() throws Exception {
        // Initialize the database
        insertedDoorEvent = doorEventRepository.saveAndFlush(doorEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the doorEvent
        DoorEvent updatedDoorEvent = doorEventRepository.findById(doorEvent.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedDoorEvent are not directly saved in db
        em.detach(updatedDoorEvent);
        updatedDoorEvent.timestamp(UPDATED_TIMESTAMP).doorOpen(UPDATED_DOOR_OPEN).location(UPDATED_LOCATION);

        restDoorEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedDoorEvent.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedDoorEvent))
            )
            .andExpect(status().isOk());

        // Validate the DoorEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedDoorEventToMatchAllProperties(updatedDoorEvent);
    }

    @Test
    @Transactional
    void putNonExistingDoorEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        doorEvent.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restDoorEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, doorEvent.getId()).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(doorEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the DoorEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchDoorEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        doorEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restDoorEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(doorEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the DoorEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamDoorEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        doorEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restDoorEventMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(doorEvent)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the DoorEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateDoorEventWithPatch() throws Exception {
        // Initialize the database
        insertedDoorEvent = doorEventRepository.saveAndFlush(doorEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the doorEvent using partial update
        DoorEvent partialUpdatedDoorEvent = new DoorEvent();
        partialUpdatedDoorEvent.setId(doorEvent.getId());

        partialUpdatedDoorEvent.timestamp(UPDATED_TIMESTAMP).doorOpen(UPDATED_DOOR_OPEN).location(UPDATED_LOCATION);

        restDoorEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedDoorEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedDoorEvent))
            )
            .andExpect(status().isOk());

        // Validate the DoorEvent in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertDoorEventUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedDoorEvent, doorEvent),
            getPersistedDoorEvent(doorEvent)
        );
    }

    @Test
    @Transactional
    void fullUpdateDoorEventWithPatch() throws Exception {
        // Initialize the database
        insertedDoorEvent = doorEventRepository.saveAndFlush(doorEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the doorEvent using partial update
        DoorEvent partialUpdatedDoorEvent = new DoorEvent();
        partialUpdatedDoorEvent.setId(doorEvent.getId());

        partialUpdatedDoorEvent.timestamp(UPDATED_TIMESTAMP).doorOpen(UPDATED_DOOR_OPEN).location(UPDATED_LOCATION);

        restDoorEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedDoorEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedDoorEvent))
            )
            .andExpect(status().isOk());

        // Validate the DoorEvent in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertDoorEventUpdatableFieldsEquals(partialUpdatedDoorEvent, getPersistedDoorEvent(partialUpdatedDoorEvent));
    }

    @Test
    @Transactional
    void patchNonExistingDoorEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        doorEvent.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restDoorEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, doorEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(doorEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the DoorEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchDoorEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        doorEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restDoorEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(doorEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the DoorEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamDoorEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        doorEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restDoorEventMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(doorEvent)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the DoorEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteDoorEvent() throws Exception {
        // Initialize the database
        insertedDoorEvent = doorEventRepository.saveAndFlush(doorEvent);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the doorEvent
        restDoorEventMockMvc
            .perform(delete(ENTITY_API_URL_ID, doorEvent.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return doorEventRepository.count();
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

    protected DoorEvent getPersistedDoorEvent(DoorEvent doorEvent) {
        return doorEventRepository.findById(doorEvent.getId()).orElseThrow();
    }

    protected void assertPersistedDoorEventToMatchAllProperties(DoorEvent expectedDoorEvent) {
        assertDoorEventAllPropertiesEquals(expectedDoorEvent, getPersistedDoorEvent(expectedDoorEvent));
    }

    protected void assertPersistedDoorEventToMatchUpdatableProperties(DoorEvent expectedDoorEvent) {
        assertDoorEventAllUpdatablePropertiesEquals(expectedDoorEvent, getPersistedDoorEvent(expectedDoorEvent));
    }
}
