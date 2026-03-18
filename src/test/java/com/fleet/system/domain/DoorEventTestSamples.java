package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class DoorEventTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static DoorEvent getDoorEventSample1() {
        return new DoorEvent().id(1L).location("location1");
    }

    public static DoorEvent getDoorEventSample2() {
        return new DoorEvent().id(2L).location("location2");
    }

    public static DoorEvent getDoorEventRandomSampleGenerator() {
        return new DoorEvent().id(longCount.incrementAndGet()).location(UUID.randomUUID().toString());
    }
}
