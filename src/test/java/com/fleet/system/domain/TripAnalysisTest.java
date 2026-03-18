package com.fleet.system.domain;

import static com.fleet.system.domain.TripAnalysisTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.fleet.system.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class TripAnalysisTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(TripAnalysis.class);
        TripAnalysis tripAnalysis1 = getTripAnalysisSample1();
        TripAnalysis tripAnalysis2 = new TripAnalysis();
        assertThat(tripAnalysis1).isNotEqualTo(tripAnalysis2);

        tripAnalysis2.setId(tripAnalysis1.getId());
        assertThat(tripAnalysis1).isEqualTo(tripAnalysis2);

        tripAnalysis2 = getTripAnalysisSample2();
        assertThat(tripAnalysis1).isNotEqualTo(tripAnalysis2);
    }
}
