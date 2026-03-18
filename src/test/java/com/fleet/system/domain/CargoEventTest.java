package com.fleet.system.domain;

import static com.fleet.system.domain.CargoEventTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.fleet.system.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class CargoEventTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(CargoEvent.class);
        CargoEvent cargoEvent1 = getCargoEventSample1();
        CargoEvent cargoEvent2 = new CargoEvent();
        assertThat(cargoEvent1).isNotEqualTo(cargoEvent2);

        cargoEvent2.setId(cargoEvent1.getId());
        assertThat(cargoEvent1).isEqualTo(cargoEvent2);

        cargoEvent2 = getCargoEventSample2();
        assertThat(cargoEvent1).isNotEqualTo(cargoEvent2);
    }
}
