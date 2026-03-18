package com.fleet.system.domain;

import static com.fleet.system.domain.VehicleStateTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.fleet.system.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class VehicleStateTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(VehicleState.class);
        VehicleState vehicleState1 = getVehicleStateSample1();
        VehicleState vehicleState2 = new VehicleState();
        assertThat(vehicleState1).isNotEqualTo(vehicleState2);

        vehicleState2.setId(vehicleState1.getId());
        assertThat(vehicleState1).isEqualTo(vehicleState2);

        vehicleState2 = getVehicleStateSample2();
        assertThat(vehicleState1).isNotEqualTo(vehicleState2);
    }
}
