package com.fleet.system.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import java.io.Serial;
import java.io.Serializable;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

/**
 * =========================
 * ANALYTICS
 * =========================
 */
@Schema(description = "=========================\nANALYTICS\n=========================")
@Entity
@Table(name = "trip_analysis")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class TripAnalysis implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @Column(name = "deviation_distance")
    private Double deviationDistance;

    @Column(name = "deviation_time")
    private Double deviationTime;

    @Column(name = "efficiency_score")
    private Double efficiencyScore;

    @Column(name = "fuel_efficiency")
    private Double fuelEfficiency;

    @Column(name = "risk_score")
    private Double riskScore;

    @Column(name = "expected_vs_actual_score")
    private Double expectedVsActualScore;

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public TripAnalysis id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Double getDeviationDistance() {
        return this.deviationDistance;
    }

    public TripAnalysis deviationDistance(Double deviationDistance) {
        this.setDeviationDistance(deviationDistance);
        return this;
    }

    public void setDeviationDistance(Double deviationDistance) {
        this.deviationDistance = deviationDistance;
    }

    public Double getDeviationTime() {
        return this.deviationTime;
    }

    public TripAnalysis deviationTime(Double deviationTime) {
        this.setDeviationTime(deviationTime);
        return this;
    }

    public void setDeviationTime(Double deviationTime) {
        this.deviationTime = deviationTime;
    }

    public Double getEfficiencyScore() {
        return this.efficiencyScore;
    }

    public TripAnalysis efficiencyScore(Double efficiencyScore) {
        this.setEfficiencyScore(efficiencyScore);
        return this;
    }

    public void setEfficiencyScore(Double efficiencyScore) {
        this.efficiencyScore = efficiencyScore;
    }

    public Double getFuelEfficiency() {
        return this.fuelEfficiency;
    }

    public TripAnalysis fuelEfficiency(Double fuelEfficiency) {
        this.setFuelEfficiency(fuelEfficiency);
        return this;
    }

    public void setFuelEfficiency(Double fuelEfficiency) {
        this.fuelEfficiency = fuelEfficiency;
    }

    public Double getRiskScore() {
        return this.riskScore;
    }

    public TripAnalysis riskScore(Double riskScore) {
        this.setRiskScore(riskScore);
        return this;
    }

    public void setRiskScore(Double riskScore) {
        this.riskScore = riskScore;
    }

    public Double getExpectedVsActualScore() {
        return this.expectedVsActualScore;
    }

    public TripAnalysis expectedVsActualScore(Double expectedVsActualScore) {
        this.setExpectedVsActualScore(expectedVsActualScore);
        return this;
    }

    public void setExpectedVsActualScore(Double expectedVsActualScore) {
        this.expectedVsActualScore = expectedVsActualScore;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof TripAnalysis)) {
            return false;
        }
        return getId() != null && getId().equals(((TripAnalysis) o).getId());
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "TripAnalysis{" +
            "id=" + getId() +
            ", deviationDistance=" + getDeviationDistance() +
            ", deviationTime=" + getDeviationTime() +
            ", efficiencyScore=" + getEfficiencyScore() +
            ", fuelEfficiency=" + getFuelEfficiency() +
            ", riskScore=" + getRiskScore() +
            ", expectedVsActualScore=" + getExpectedVsActualScore() +
            "}";
    }
}
