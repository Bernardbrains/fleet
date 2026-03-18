package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class VideoEventTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static VideoEvent getVideoEventSample1() {
        return new VideoEvent().id(1L).eventType("eventType1").videoUrl("videoUrl1").snapshotUrl("snapshotUrl1");
    }

    public static VideoEvent getVideoEventSample2() {
        return new VideoEvent().id(2L).eventType("eventType2").videoUrl("videoUrl2").snapshotUrl("snapshotUrl2");
    }

    public static VideoEvent getVideoEventRandomSampleGenerator() {
        return new VideoEvent()
            .id(longCount.incrementAndGet())
            .eventType(UUID.randomUUID().toString())
            .videoUrl(UUID.randomUUID().toString())
            .snapshotUrl(UUID.randomUUID().toString());
    }
}
