package com.fleet.system.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serial;
import java.io.Serializable;
import java.time.Instant;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

/**
 * A VehicleState.
 */
@Entity
@Table(name = "vehicle_state")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class VehicleState implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @NotNull
    @Column(name = "timestamp", nullable = false)
    private Instant timestamp;

    @Column(name = "fuel_level")
    private Double fuelLevel;

    @Column(name = "engine_status")
    private Boolean engineStatus;

    @Column(name = "mileage")
    private Double mileage;

    @Column(name = "temperature")
    private Double temperature;

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public VehicleState id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Instant getTimestamp() {
        return this.timestamp;
    }

    public VehicleState timestamp(Instant timestamp) {
        this.setTimestamp(timestamp);
        return this;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }

    public Double getFuelLevel() {
        return this.fuelLevel;
    }

    public VehicleState fuelLevel(Double fuelLevel) {
        this.setFuelLevel(fuelLevel);
        return this;
    }

    public void setFuelLevel(Double fuelLevel) {
        this.fuelLevel = fuelLevel;
    }

    public Boolean getEngineStatus() {
        return this.engineStatus;
    }

    public VehicleState engineStatus(Boolean engineStatus) {
        this.setEngineStatus(engineStatus);
        return this;
    }

    public void setEngineStatus(Boolean engineStatus) {
        this.engineStatus = engineStatus;
    }

    public Double getMileage() {
        return this.mileage;
    }

    public VehicleState mileage(Double mileage) {
        this.setMileage(mileage);
        return this;
    }

    public void setMileage(Double mileage) {
        this.mileage = mileage;
    }

    public Double getTemperature() {
        return this.temperature;
    }

    public VehicleState temperature(Double temperature) {
        this.setTemperature(temperature);
        return this;
    }

    public void setTemperature(Double temperature) {
        this.temperature = temperature;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof VehicleState)) {
            return false;
        }
        return getId() != null && getId().equals(((VehicleState) o).getId());
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "VehicleState{" +
            "id=" + getId() +
            ", timestamp='" + getTimestamp() + "'" +
            ", fuelLevel=" + getFuelLevel() +
            ", engineStatus='" + getEngineStatus() + "'" +
            ", mileage=" + getMileage() +
            ", temperature=" + getTemperature() +
            "}";
    }
}
