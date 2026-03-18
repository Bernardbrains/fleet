package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class SystemEventTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static SystemEvent getSystemEventSample1() {
        return new SystemEvent().id(1L).eventType("eventType1").sourceId(1L).description("description1").severity("severity1");
    }

    public static SystemEvent getSystemEventSample2() {
        return new SystemEvent().id(2L).eventType("eventType2").sourceId(2L).description("description2").severity("severity2");
    }

    public static SystemEvent getSystemEventRandomSampleGenerator() {
        return new SystemEvent()
            .id(longCount.incrementAndGet())
            .eventType(UUID.randomUUID().toString())
            .sourceId(longCount.incrementAndGet())
            .description(UUID.randomUUID().toString())
            .severity(UUID.randomUUID().toString());
    }
}
