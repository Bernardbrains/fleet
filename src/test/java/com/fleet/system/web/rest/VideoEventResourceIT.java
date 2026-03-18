package com.fleet.system.web.rest;

import static com.fleet.system.domain.VideoEventAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.VideoEvent;
import com.fleet.system.repository.VideoEventRepository;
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
 * Integration tests for the {@link VideoEventResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class VideoEventResourceIT {

    private static final Instant DEFAULT_TIMESTAMP = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_TIMESTAMP = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final String DEFAULT_EVENT_TYPE = "AAAAAAAAAA";
    private static final String UPDATED_EVENT_TYPE = "BBBBBBBBBB";

    private static final String DEFAULT_VIDEO_URL = "AAAAAAAAAA";
    private static final String UPDATED_VIDEO_URL = "BBBBBBBBBB";

    private static final String DEFAULT_SNAPSHOT_URL = "AAAAAAAAAA";
    private static final String UPDATED_SNAPSHOT_URL = "BBBBBBBBBB";

    private static final String ENTITY_API_URL = "/api/video-events";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private VideoEventRepository videoEventRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restVideoEventMockMvc;

    private VideoEvent videoEvent;

    private VideoEvent insertedVideoEvent;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static VideoEvent createEntity() {
        return new VideoEvent()
            .timestamp(DEFAULT_TIMESTAMP)
            .eventType(DEFAULT_EVENT_TYPE)
            .videoUrl(DEFAULT_VIDEO_URL)
            .snapshotUrl(DEFAULT_SNAPSHOT_URL);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static VideoEvent createUpdatedEntity() {
        return new VideoEvent()
            .timestamp(UPDATED_TIMESTAMP)
            .eventType(UPDATED_EVENT_TYPE)
            .videoUrl(UPDATED_VIDEO_URL)
            .snapshotUrl(UPDATED_SNAPSHOT_URL);
    }

    @BeforeEach
    void initTest() {
        videoEvent = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedVideoEvent != null) {
            videoEventRepository.delete(insertedVideoEvent);
            insertedVideoEvent = null;
        }
    }

    @Test
    @Transactional
    void createVideoEvent() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the VideoEvent
        var returnedVideoEvent = om.readValue(
            restVideoEventMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(videoEvent)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            VideoEvent.class
        );

        // Validate the VideoEvent in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertVideoEventUpdatableFieldsEquals(returnedVideoEvent, getPersistedVideoEvent(returnedVideoEvent));

        insertedVideoEvent = returnedVideoEvent;
    }

    @Test
    @Transactional
    void createVideoEventWithExistingId() throws Exception {
        // Create the VideoEvent with an existing ID
        videoEvent.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restVideoEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(videoEvent)))
            .andExpect(status().isBadRequest());

        // Validate the VideoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkTimestampIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        videoEvent.setTimestamp(null);

        // Create the VideoEvent, which fails.

        restVideoEventMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(videoEvent)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllVideoEvents() throws Exception {
        // Initialize the database
        insertedVideoEvent = videoEventRepository.saveAndFlush(videoEvent);

        // Get all the videoEventList
        restVideoEventMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(videoEvent.getId().intValue())))
            .andExpect(jsonPath("$.[*].timestamp").value(hasItem(DEFAULT_TIMESTAMP.toString())))
            .andExpect(jsonPath("$.[*].eventType").value(hasItem(DEFAULT_EVENT_TYPE)))
            .andExpect(jsonPath("$.[*].videoUrl").value(hasItem(DEFAULT_VIDEO_URL)))
            .andExpect(jsonPath("$.[*].snapshotUrl").value(hasItem(DEFAULT_SNAPSHOT_URL)));
    }

    @Test
    @Transactional
    void getVideoEvent() throws Exception {
        // Initialize the database
        insertedVideoEvent = videoEventRepository.saveAndFlush(videoEvent);

        // Get the videoEvent
        restVideoEventMockMvc
            .perform(get(ENTITY_API_URL_ID, videoEvent.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(videoEvent.getId().intValue()))
            .andExpect(jsonPath("$.timestamp").value(DEFAULT_TIMESTAMP.toString()))
            .andExpect(jsonPath("$.eventType").value(DEFAULT_EVENT_TYPE))
            .andExpect(jsonPath("$.videoUrl").value(DEFAULT_VIDEO_URL))
            .andExpect(jsonPath("$.snapshotUrl").value(DEFAULT_SNAPSHOT_URL));
    }

    @Test
    @Transactional
    void getNonExistingVideoEvent() throws Exception {
        // Get the videoEvent
        restVideoEventMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingVideoEvent() throws Exception {
        // Initialize the database
        insertedVideoEvent = videoEventRepository.saveAndFlush(videoEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the videoEvent
        VideoEvent updatedVideoEvent = videoEventRepository.findById(videoEvent.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedVideoEvent are not directly saved in db
        em.detach(updatedVideoEvent);
        updatedVideoEvent
            .timestamp(UPDATED_TIMESTAMP)
            .eventType(UPDATED_EVENT_TYPE)
            .videoUrl(UPDATED_VIDEO_URL)
            .snapshotUrl(UPDATED_SNAPSHOT_URL);

        restVideoEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedVideoEvent.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedVideoEvent))
            )
            .andExpect(status().isOk());

        // Validate the VideoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedVideoEventToMatchAllProperties(updatedVideoEvent);
    }

    @Test
    @Transactional
    void putNonExistingVideoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        videoEvent.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restVideoEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, videoEvent.getId()).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(videoEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the VideoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchVideoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        videoEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restVideoEventMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(videoEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the VideoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamVideoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        videoEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restVideoEventMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(videoEvent)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the VideoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateVideoEventWithPatch() throws Exception {
        // Initialize the database
        insertedVideoEvent = videoEventRepository.saveAndFlush(videoEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the videoEvent using partial update
        VideoEvent partialUpdatedVideoEvent = new VideoEvent();
        partialUpdatedVideoEvent.setId(videoEvent.getId());

        partialUpdatedVideoEvent.eventType(UPDATED_EVENT_TYPE);

        restVideoEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedVideoEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedVideoEvent))
            )
            .andExpect(status().isOk());

        // Validate the VideoEvent in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertVideoEventUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedVideoEvent, videoEvent),
            getPersistedVideoEvent(videoEvent)
        );
    }

    @Test
    @Transactional
    void fullUpdateVideoEventWithPatch() throws Exception {
        // Initialize the database
        insertedVideoEvent = videoEventRepository.saveAndFlush(videoEvent);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the videoEvent using partial update
        VideoEvent partialUpdatedVideoEvent = new VideoEvent();
        partialUpdatedVideoEvent.setId(videoEvent.getId());

        partialUpdatedVideoEvent
            .timestamp(UPDATED_TIMESTAMP)
            .eventType(UPDATED_EVENT_TYPE)
            .videoUrl(UPDATED_VIDEO_URL)
            .snapshotUrl(UPDATED_SNAPSHOT_URL);

        restVideoEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedVideoEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedVideoEvent))
            )
            .andExpect(status().isOk());

        // Validate the VideoEvent in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertVideoEventUpdatableFieldsEquals(partialUpdatedVideoEvent, getPersistedVideoEvent(partialUpdatedVideoEvent));
    }

    @Test
    @Transactional
    void patchNonExistingVideoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        videoEvent.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restVideoEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, videoEvent.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(videoEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the VideoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchVideoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        videoEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restVideoEventMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(videoEvent))
            )
            .andExpect(status().isBadRequest());

        // Validate the VideoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamVideoEvent() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        videoEvent.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restVideoEventMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(videoEvent)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the VideoEvent in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteVideoEvent() throws Exception {
        // Initialize the database
        insertedVideoEvent = videoEventRepository.saveAndFlush(videoEvent);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the videoEvent
        restVideoEventMockMvc
            .perform(delete(ENTITY_API_URL_ID, videoEvent.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return videoEventRepository.count();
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

    protected VideoEvent getPersistedVideoEvent(VideoEvent videoEvent) {
        return videoEventRepository.findById(videoEvent.getId()).orElseThrow();
    }

    protected void assertPersistedVideoEventToMatchAllProperties(VideoEvent expectedVideoEvent) {
        assertVideoEventAllPropertiesEquals(expectedVideoEvent, getPersistedVideoEvent(expectedVideoEvent));
    }

    protected void assertPersistedVideoEventToMatchUpdatableProperties(VideoEvent expectedVideoEvent) {
        assertVideoEventAllUpdatablePropertiesEquals(expectedVideoEvent, getPersistedVideoEvent(expectedVideoEvent));
    }
}
