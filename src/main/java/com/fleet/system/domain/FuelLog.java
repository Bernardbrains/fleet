package com.fleet.system.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serial;
import java.io.Serializable;
import java.time.Instant;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

/**
 * =========================
 * FUEL MANAGEMENT
 * =========================
 */
@Schema(description = "=========================\nFUEL MANAGEMENT\n=========================")
@Entity
@Table(name = "fuel_log")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class FuelLog implements Serializable {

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

    @NotNull
    @Column(name = "liters", nullable = false)
    private Double liters;

    @Column(name = "cost")
    private Double cost;

    @Column(name = "odometer")
    private Double odometer;

    @Column(name = "location")
    private String location;

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public FuelLog id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Instant getTimestamp() {
        return this.timestamp;
    }

    public FuelLog timestamp(Instant timestamp) {
        this.setTimestamp(timestamp);
        return this;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }

    public Double getLiters() {
        return this.liters;
    }

    public FuelLog liters(Double liters) {
        this.setLiters(liters);
        return this;
    }

    public void setLiters(Double liters) {
        this.liters = liters;
    }

    public Double getCost() {
        return this.cost;
    }

    public FuelLog cost(Double cost) {
        this.setCost(cost);
        return this;
    }

    public void setCost(Double cost) {
        this.cost = cost;
    }

    public Double getOdometer() {
        return this.odometer;
    }

    public FuelLog odometer(Double odometer) {
        this.setOdometer(odometer);
        return this;
    }

    public void setOdometer(Double odometer) {
        this.odometer = odometer;
    }

    public String getLocation() {
        return this.location;
    }

    public FuelLog location(String location) {
        this.setLocation(location);
        return this;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof FuelLog)) {
            return false;
        }
        return getId() != null && getId().equals(((FuelLog) o).getId());
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "FuelLog{" +
            "id=" + getId() +
            ", timestamp='" + getTimestamp() + "'" +
            ", liters=" + getLiters() +
            ", cost=" + getCost() +
            ", odometer=" + getOdometer() +
            ", location='" + getLocation() + "'" +
            "}";
    }
}
