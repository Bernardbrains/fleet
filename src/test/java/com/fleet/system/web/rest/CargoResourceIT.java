package com.fleet.system.web.rest;

import static com.fleet.system.domain.CargoAsserts.*;
import static com.fleet.system.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleet.system.IntegrationTest;
import com.fleet.system.domain.Cargo;
import com.fleet.system.repository.CargoRepository;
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
 * Integration tests for the {@link CargoResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class CargoResourceIT {

    private static final String DEFAULT_DESCRIPTION = "AAAAAAAAAA";
    private static final String UPDATED_DESCRIPTION = "BBBBBBBBBB";

    private static final Double DEFAULT_WEIGHT = 1D;
    private static final Double UPDATED_WEIGHT = 2D;

    private static final Double DEFAULT_VOLUME = 1D;
    private static final Double UPDATED_VOLUME = 2D;

    private static final String DEFAULT_STATUS = "AAAAAAAAAA";
    private static final String UPDATED_STATUS = "BBBBBBBBBB";

    private static final String ENTITY_API_URL = "/api/cargos";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private CargoRepository cargoRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restCargoMockMvc;

    private Cargo cargo;

    private Cargo insertedCargo;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Cargo createEntity() {
        return new Cargo().description(DEFAULT_DESCRIPTION).weight(DEFAULT_WEIGHT).volume(DEFAULT_VOLUME).status(DEFAULT_STATUS);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Cargo createUpdatedEntity() {
        return new Cargo().description(UPDATED_DESCRIPTION).weight(UPDATED_WEIGHT).volume(UPDATED_VOLUME).status(UPDATED_STATUS);
    }

    @BeforeEach
    void initTest() {
        cargo = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedCargo != null) {
            cargoRepository.delete(insertedCargo);
            insertedCargo = null;
        }
    }

    @Test
    @Transactional
    void createCargo() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the Cargo
        var returnedCargo = om.readValue(
            restCargoMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargo)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            Cargo.class
        );

        // Validate the Cargo in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertCargoUpdatableFieldsEquals(returnedCargo, getPersistedCargo(returnedCargo));

        insertedCargo = returnedCargo;
    }

    @Test
    @Transactional
    void createCargoWithExistingId() throws Exception {
        // Create the Cargo with an existing ID
        cargo.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restCargoMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargo)))
            .andExpect(status().isBadRequest());

        // Validate the Cargo in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void getAllCargos() throws Exception {
        // Initialize the database
        insertedCargo = cargoRepository.saveAndFlush(cargo);

        // Get all the cargoList
        restCargoMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(cargo.getId().intValue())))
            .andExpect(jsonPath("$.[*].description").value(hasItem(DEFAULT_DESCRIPTION)))
            .andExpect(jsonPath("$.[*].weight").value(hasItem(DEFAULT_WEIGHT)))
            .andExpect(jsonPath("$.[*].volume").value(hasItem(DEFAULT_VOLUME)))
            .andExpect(jsonPath("$.[*].status").value(hasItem(DEFAULT_STATUS)));
    }

    @Test
    @Transactional
    void getCargo() throws Exception {
        // Initialize the database
        insertedCargo = cargoRepository.saveAndFlush(cargo);

        // Get the cargo
        restCargoMockMvc
            .perform(get(ENTITY_API_URL_ID, cargo.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(cargo.getId().intValue()))
            .andExpect(jsonPath("$.description").value(DEFAULT_DESCRIPTION))
            .andExpect(jsonPath("$.weight").value(DEFAULT_WEIGHT))
            .andExpect(jsonPath("$.volume").value(DEFAULT_VOLUME))
            .andExpect(jsonPath("$.status").value(DEFAULT_STATUS));
    }

    @Test
    @Transactional
    void getNonExistingCargo() throws Exception {
        // Get the cargo
        restCargoMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingCargo() throws Exception {
        // Initialize the database
        insertedCargo = cargoRepository.saveAndFlush(cargo);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the cargo
        Cargo updatedCargo = cargoRepository.findById(cargo.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedCargo are not directly saved in db
        em.detach(updatedCargo);
        updatedCargo.description(UPDATED_DESCRIPTION).weight(UPDATED_WEIGHT).volume(UPDATED_VOLUME).status(UPDATED_STATUS);

        restCargoMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedCargo.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedCargo))
            )
            .andExpect(status().isOk());

        // Validate the Cargo in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedCargoToMatchAllProperties(updatedCargo);
    }

    @Test
    @Transactional
    void putNonExistingCargo() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargo.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restCargoMockMvc
            .perform(put(ENTITY_API_URL_ID, cargo.getId()).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargo)))
            .andExpect(status().isBadRequest());

        // Validate the Cargo in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchCargo() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargo.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCargoMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(cargo))
            )
            .andExpect(status().isBadRequest());

        // Validate the Cargo in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamCargo() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargo.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCargoMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(cargo)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Cargo in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateCargoWithPatch() throws Exception {
        // Initialize the database
        insertedCargo = cargoRepository.saveAndFlush(cargo);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the cargo using partial update
        Cargo partialUpdatedCargo = new Cargo();
        partialUpdatedCargo.setId(cargo.getId());

        partialUpdatedCargo.description(UPDATED_DESCRIPTION).volume(UPDATED_VOLUME).status(UPDATED_STATUS);

        restCargoMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedCargo.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedCargo))
            )
            .andExpect(status().isOk());

        // Validate the Cargo in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertCargoUpdatableFieldsEquals(createUpdateProxyForBean(partialUpdatedCargo, cargo), getPersistedCargo(cargo));
    }

    @Test
    @Transactional
    void fullUpdateCargoWithPatch() throws Exception {
        // Initialize the database
        insertedCargo = cargoRepository.saveAndFlush(cargo);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the cargo using partial update
        Cargo partialUpdatedCargo = new Cargo();
        partialUpdatedCargo.setId(cargo.getId());

        partialUpdatedCargo.description(UPDATED_DESCRIPTION).weight(UPDATED_WEIGHT).volume(UPDATED_VOLUME).status(UPDATED_STATUS);

        restCargoMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedCargo.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedCargo))
            )
            .andExpect(status().isOk());

        // Validate the Cargo in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertCargoUpdatableFieldsEquals(partialUpdatedCargo, getPersistedCargo(partialUpdatedCargo));
    }

    @Test
    @Transactional
    void patchNonExistingCargo() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargo.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restCargoMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, cargo.getId()).contentType("application/merge-patch+json").content(om.writeValueAsBytes(cargo))
            )
            .andExpect(status().isBadRequest());

        // Validate the Cargo in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchCargo() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargo.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCargoMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(cargo))
            )
            .andExpect(status().isBadRequest());

        // Validate the Cargo in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamCargo() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        cargo.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCargoMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(cargo)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Cargo in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteCargo() throws Exception {
        // Initialize the database
        insertedCargo = cargoRepository.saveAndFlush(cargo);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the cargo
        restCargoMockMvc
            .perform(delete(ENTITY_API_URL_ID, cargo.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return cargoRepository.count();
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

    protected Cargo getPersistedCargo(Cargo cargo) {
        return cargoRepository.findById(cargo.getId()).orElseThrow();
    }

    protected void assertPersistedCargoToMatchAllProperties(Cargo expectedCargo) {
        assertCargoAllPropertiesEquals(expectedCargo, getPersistedCargo(expectedCargo));
    }

    protected void assertPersistedCargoToMatchUpdatableProperties(Cargo expectedCargo) {
        assertCargoAllUpdatablePropertiesEquals(expectedCargo, getPersistedCargo(expectedCargo));
    }
}
