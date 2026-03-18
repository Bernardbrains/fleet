package com.fleet.system.domain;

import static com.fleet.system.domain.TrackingDataTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.fleet.system.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class TrackingDataTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(TrackingData.class);
        TrackingData trackingData1 = getTrackingDataSample1();
        TrackingData trackingData2 = new TrackingData();
        assertThat(trackingData1).isNotEqualTo(trackingData2);

        trackingData2.setId(trackingData1.getId());
        assertThat(trackingData1).isEqualTo(trackingData2);

        trackingData2 = getTrackingDataSample2();
        assertThat(trackingData1).isNotEqualTo(trackingData2);
    }
}
