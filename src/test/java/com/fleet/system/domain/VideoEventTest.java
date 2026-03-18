package com.fleet.system.domain;

import static com.fleet.system.domain.VideoEventTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.fleet.system.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class VideoEventTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(VideoEvent.class);
        VideoEvent videoEvent1 = getVideoEventSample1();
        VideoEvent videoEvent2 = new VideoEvent();
        assertThat(videoEvent1).isNotEqualTo(videoEvent2);

        videoEvent2.setId(videoEvent1.getId());
        assertThat(videoEvent1).isEqualTo(videoEvent2);

        videoEvent2 = getVideoEventSample2();
        assertThat(videoEvent1).isNotEqualTo(videoEvent2);
    }
}
