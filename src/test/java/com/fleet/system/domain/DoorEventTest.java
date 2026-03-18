package com.fleet.system.domain;

import static com.fleet.system.domain.DoorEventTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.fleet.system.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class DoorEventTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(DoorEvent.class);
        DoorEvent doorEvent1 = getDoorEventSample1();
        DoorEvent doorEvent2 = new DoorEvent();
        assertThat(doorEvent1).isNotEqualTo(doorEvent2);

        doorEvent2.setId(doorEvent1.getId());
        assertThat(doorEvent1).isEqualTo(doorEvent2);

        doorEvent2 = getDoorEventSample2();
        assertThat(doorEvent1).isNotEqualTo(doorEvent2);
    }
}
