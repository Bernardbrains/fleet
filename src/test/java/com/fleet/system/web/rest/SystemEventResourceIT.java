package com.fleet.system.web.rest;

import static com.fleet.system.domain.SystemEventAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.SystemEvent;
import com.fleet.system.domain.enumeration.EventSourceType;
import com.fleet.system.repository.SystemEventRepository;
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
 * Integration tests for the {@link SystemEventResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class SystemEventResourceIT {

    private static final String DEFAULT_EVENT_TYPE = "AAAAAAAAAA";
    private static final String UPDATED_EVENT_TYPE = "BBBBBBBBBB";

    private static final EventSourceType DEFAULT_SOURCE_TYPE = EventSourceType.VEHICLE;
    private static final EventSourceType UPDATED_SOURCE_TYPE = EventSourceType.DRIVER;

    private static final Long DEFAULT_SOURCE_ID = 1L;
    private static final Long UPDATED_SOURCE_ID = 2L;

    private static final Instant DEFAULT_TIMESTAMP = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_TIMESTAMP = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final String DEFAULT_DESCRIPTION = "AAAAAAAAAA";
    private static final String UPDATED_DESCRIPTION = "BBBBBBBBBB";

    private static final String DEFAULT_SEVERITY = "AAAAAAAAAA";
    private static final String UPDATED_SEVERITY = "BBBBBBBBBB";

    private static final String ENTITY_API_URL = "/api/system-events";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private SystemEventRepository systemEventRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restSystemEventMockMvc;

    private SystemEvent systemEvent;

    private SystemEvent insertedSystemEvent;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static SystemEvent createEntity() {
        return new SystemEvent()
            .eventType(DEFAULT_EVENT_TYPE)
            .sourceType(DEFAULT_SOURCE_TYPE)
            .sourceId(DEFAULT_SOURCE_ID)
            .timestamp(DEFAULT_TIMESTAMP)
            .description(DEFAULT_DESCRIPTION)
            .severity(DEFAULT_SEVERITY);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static SystemEvent createUpdatedEntity() {
        return new SystemEvent()
            .eventType(UPDATED_EVENT_TYPE)
            .sourceType(UPDATED_SOURCE_TYPE)
            .sourceId(UPDATED_SOURCE_ID)
            .timestamp(UPDATED_TIMESTAMP)
            .description(UPDATED_DESCRIPTION)
            .severity(UPDATED_SEVERITY);
    }

    @BeforeEach
    void initTest() {
        systemEvent = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedSystemEvent != null) {
            systemEventRepository.delete(insertedSystemEvent);
            insertedSystemEvent = null;
        }
    }

    @Test
    @Transactional
    void createSystemEvent() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the SystemEvent
        var returnedSystemEvent = om.readValue(
            restSystemEventMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(systemEvent)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            SystemEvent.class
        );

        // Validate the SystemEvent in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertSystemEventUpdatableFieldsEquals(returnedSystemEvent, getPersistedSystemEvent(returnedSystemEvent));

        insertedSystemEvent = returnedSystemEvent;
    }

    @Test
    @Transactional
    void createSystemEventWithExistingId() throws Exception {
        // Create the SystemEvent with an existing ID
        systemEvent.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restSystemEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(systemEvent)))
            .andExpect(status().isBadRequest());

        // Validate the SystemEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkEventTypeIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        systemEvent.setEventType(null);

        // Create the SystemEvent, which fails.

        restSystemEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(systemEvent)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkTimestampIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        systemEvent.setTimestamp(null);

        // Create the SystemEvent, which fails.

        restSystemEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(systemEvent)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllSystemEvents() throws Exception {
        // Initialize the database
        insertedSystemEvent = systemEventRepository.saveAndFlush(systemEvent);

        // Get all the systemEventList
        restSystemEventMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(systemEvent.getId().intValue())))
            .andExpect(jsonPath("$.[*].eventType").value(hasItem(DEFAULT_EVENT_TYPE)))
            .andExpect(jsonPath("$.[*].sourceType").value(hasItem(DEFAULT_SOURCE_TYPE.toString())))
            .andExpect(jsonPath("$.[*].sourceId").value(hasItem(DEFAULT_SOURCE_ID.intValue())))
            .andExpect(jsonPath("$.[*].timestamp").value(hasItem(DEFAULT_TIMESTAMP.toString())))
            .andExpect(jsonPath("$.[*].description").value(hasItem(DEFAULT_DESCRIPTION)))
            .andExpect(jsonPath("$.[*].severity").value(hasItem(DEFAULT_SEVERITY)));
    }

    @Test
    @Transactional
    void getSystemEvent() throws Exception {
        // Initialize the database
        insertedSystemEvent = systemEventRepository.saveAndFlush(systemEvent);

        // Get the systemEvent
        restSystemEventMockMvc
            .perform(get(ENTITY_API_URL_ID, systemEvent.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(systemEvent.getId().intValue()))
            .andExpect(jsonPath("$.eventType").value(DEFAULT_EVENT_TYPE))
            .andExpect(jsonPath("$.sourceType").value(DEFAULT_SOURCE_TYPE.toString()))
            .andExpect(jsonPath("$.sourceId").value(DEFAULT_SOURCE_ID.intValue()))
            .andExpect(jsonPath("$.timestamp").value(DEFAULT_TIMESTAMP.toString()))
            .andExpect(jsonPath("$.description").value(DEFAULT_DESCRIPTION))
            .andExpect(jsonPath("$.severity").value(DEFAULT_SEVERITY));
    }

    @Test
    @Transactional
    void getNonExistingSystemEvent() throws Exception {
        // Get the systemEvent
        restSystemEventMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingSystemEvent() throws Exception {
        // Initialize the database
        insertedSystemEvent = systemEventRepository.saveAndFlush(systemEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the systemEvent
        SystemEvent updatedSystemEvent = systemEventRepository.findById(systemEvent.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedSystemEvent are not directly saved in db
        em.detach(updatedSystemEvent);
        updatedSystemEvent
            .eventType(UPDATED_EVENT_TYPE)
            .sourceType(UPDATED_SOURCE_TYPE)
            .sourceId(UPDATED_SOURCE_ID)
            .timestamp(UPDATED_TIMESTAMP)
            .description(UPDATED_DESCRIPTION)
            .severity(UPDATED_SEVERITY);

        restSystemEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedSystemEvent.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedSystemEvent))
            )
            .andExpect(status().isOk());

        // Validate the SystemEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedSystemEventToMatchAllProperties(updatedSystemEvent);
    }

    @Test
    @Transactional
    void putNonExistingSystemEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        systemEvent.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSystemEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, systemEvent.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(systemEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the SystemEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchSystemEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        systemEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSystemEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(systemEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the SystemEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamSystemEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        systemEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSystemEventMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(systemEvent)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the SystemEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateSystemEventWithPatch() throws Exception {
        // Initialize the database
        insertedSystemEvent = systemEventRepository.saveAndFlush(systemEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the systemEvent using partial update
        SystemEvent partialUpdatedSystemEvent = new SystemEvent();
        partialUpdatedSystemEvent.setId(systemEvent.getId());

        partialUpdatedSystemEvent
            .eventType(UPDATED_EVENT_TYPE)
            .sourceType(UPDATED_SOURCE_TYPE)
            .sourceId(UPDATED_SOURCE_ID)
            .description(UPDATED_DESCRIPTION);

        restSystemEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSystemEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedSystemEvent))
            )
            .andExpect(status().isOk());

        // Validate the SystemEvent in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertSystemEventUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedSystemEvent, systemEvent),
            getPersistedSystemEvent(systemEvent)
        );
    }

    @Test
    @Transactional
    void fullUpdateSystemEventWithPatch() throws Exception {
        // Initialize the database
        insertedSystemEvent = systemEventRepository.saveAndFlush(systemEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the systemEvent using partial update
        SystemEvent partialUpdatedSystemEvent = new SystemEvent();
        partialUpdatedSystemEvent.setId(systemEvent.getId());

        partialUpdatedSystemEvent
            .eventType(UPDATED_EVENT_TYPE)
            .sourceType(UPDATED_SOURCE_TYPE)
            .sourceId(UPDATED_SOURCE_ID)
            .timestamp(UPDATED_TIMESTAMP)
            .description(UPDATED_DESCRIPTION)
            .severity(UPDATED_SEVERITY);

        restSystemEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSystemEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedSystemEvent))
            )
            .andExpect(status().isOk());

        // Validate the SystemEvent in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertSystemEventUpdatableFieldsEquals(partialUpdatedSystemEvent, getPersistedSystemEvent(partialUpdatedSystemEvent));
    }

    @Test
    @Transactional
    void patchNonExistingSystemEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        systemEvent.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSystemEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, systemEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(systemEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the SystemEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchSystemEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        systemEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSystemEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(systemEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the SystemEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamSystemEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        systemEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSystemEventMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(systemEvent)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the SystemEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteSystemEvent() throws Exception {
        // Initialize the database
        insertedSystemEvent = systemEventRepository.saveAndFlush(systemEvent);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the systemEvent
        restSystemEventMockMvc
            .perform(delete(ENTITY_API_URL_ID, systemEvent.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return systemEventRepository.count();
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

    protected SystemEvent getPersistedSystemEvent(SystemEvent systemEvent) {
        return systemEventRepository.findById(systemEvent.getId()).orElseThrow();
    }

    protected void assertPersistedSystemEventToMatchAllProperties(SystemEvent expectedSystemEvent) {
        assertSystemEventAllPropertiesEquals(expectedSystemEvent, getPersistedSystemEvent(expectedSystemEvent));
    }

    protected void assertPersistedSystemEventToMatchUpdatableProperties(SystemEvent expectedSystemEvent) {
        assertSystemEventAllUpdatablePropertiesEquals(expectedSystemEvent, getPersistedSystemEvent(expectedSystemEvent));
    }
}
