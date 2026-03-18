package com.fleet.system.domain;

import com.fleet.system.domain.enumeration.TripStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serial;
import java.io.Serializable;
import java.time.Instant;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

/**
 * A Trip.
 */
@Entity
@Table(name = "trip")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class Trip implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @Column(name = "name")
    private String name;

    @NotNull
    @Column(name = "origin", nullable = false)
    private String origin;

    @NotNull
    @Column(name = "destination", nullable = false)
    private String destination;

    @Column(name = "planned_start_time")
    private Instant plannedStartTime;

    @Column(name = "planned_end_time")
    private Instant plannedEndTime;

    @Column(name = "actual_start_time")
    private Instant actualStartTime;

    @Column(name = "actual_end_time")
    private Instant actualEndTime;

    @Column(name = "expected_distance")
    private Double expectedDistance;

    @Column(name = "actual_distance")
    private Double actualDistance;

    @Column(name = "expected_duration")
    private Double expectedDuration;

    @Column(name = "actual_duration")
    private Double actualDuration;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private TripStatus status;

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public Trip id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return this.name;
    }

    public Trip name(String name) {
        this.setName(name);
        return this;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getOrigin() {
        return this.origin;
    }

    public Trip origin(String origin) {
        this.setOrigin(origin);
        return this;
    }

    public void setOrigin(String origin) {
        this.origin = origin;
    }

    public String getDestination() {
        return this.destination;
    }

    public Trip destination(String destination) {
        this.setDestination(destination);
        return this;
    }

    public void setDestination(String destination) {
        this.destination = destination;
    }

    public Instant getPlannedStartTime() {
        return this.plannedStartTime;
    }

    public Trip plannedStartTime(Instant plannedStartTime) {
        this.setPlannedStartTime(plannedStartTime);
        return this;
    }

    public void setPlannedStartTime(Instant plannedStartTime) {
        this.plannedStartTime = plannedStartTime;
    }

    public Instant getPlannedEndTime() {
        return this.plannedEndTime;
    }

    public Trip plannedEndTime(Instant plannedEndTime) {
        this.setPlannedEndTime(plannedEndTime);
        return this;
    }

    public void setPlannedEndTime(Instant plannedEndTime) {
        this.plannedEndTime = plannedEndTime;
    }

    public Instant getActualStartTime() {
        return this.actualStartTime;
    }

    public Trip actualStartTime(Instant actualStartTime) {
        this.setActualStartTime(actualStartTime);
        return this;
    }

    public void setActualStartTime(Instant actualStartTime) {
        this.actualStartTime = actualStartTime;
    }

    public Instant getActualEndTime() {
        return this.actualEndTime;
    }

    public Trip actualEndTime(Instant actualEndTime) {
        this.setActualEndTime(actualEndTime);
        return this;
    }

    public void setActualEndTime(Instant actualEndTime) {
        this.actualEndTime = actualEndTime;
    }

    public Double getExpectedDistance() {
        return this.expectedDistance;
    }

    public Trip expectedDistance(Double expectedDistance) {
        this.setExpectedDistance(expectedDistance);
        return this;
    }

    public void setExpectedDistance(Double expectedDistance) {
        this.expectedDistance = expectedDistance;
    }

    public Double getActualDistance() {
        return this.actualDistance;
    }

    public Trip actualDistance(Double actualDistance) {
        this.setActualDistance(actualDistance);
        return this;
    }

    public void setActualDistance(Double actualDistance) {
        this.actualDistance = actualDistance;
    }

    public Double getExpectedDuration() {
        return this.expectedDuration;
    }

    public Trip expectedDuration(Double expectedDuration) {
        this.setExpectedDuration(expectedDuration);
        return this;
    }

    public void setExpectedDuration(Double expectedDuration) {
        this.expectedDuration = expectedDuration;
    }

    public Double getActualDuration() {
        return this.actualDuration;
    }

    public Trip actualDuration(Double actualDuration) {
        this.setActualDuration(actualDuration);
        return this;
    }

    public void setActualDuration(Double actualDuration) {
        this.actualDuration = actualDuration;
    }

    public TripStatus getStatus() {
        return this.status;
    }

    public Trip status(TripStatus status) {
        this.setStatus(status);
        return this;
    }

    public void setStatus(TripStatus status) {
        this.status = status;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Trip)) {
            return false;
        }
        return getId() != null && getId().equals(((Trip) o).getId());
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "Trip{" +
            "id=" + getId() +
            ", name='" + getName() + "'" +
            ", origin='" + getOrigin() + "'" +
            ", destination='" + getDestination() + "'" +
            ", plannedStartTime='" + getPlannedStartTime() + "'" +
            ", plannedEndTime='" + getPlannedEndTime() + "'" +
            ", actualStartTime='" + getActualStartTime() + "'" +
            ", actualEndTime='" + getActualEndTime() + "'" +
            ", expectedDistance=" + getExpectedDistance() +
            ", actualDistance=" + getActualDistance() +
            ", expectedDuration=" + getExpectedDuration() +
            ", actualDuration=" + getActualDuration() +
            ", status='" + getStatus() + "'" +
            "}";
    }
}
