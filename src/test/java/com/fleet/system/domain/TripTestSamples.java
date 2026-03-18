package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class TripTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static Trip getTripSample1() {
        return new Trip().id(1L).name("name1").origin("origin1").destination("destination1");
    }

    public static Trip getTripSample2() {
        return new Trip().id(2L).name("name2").origin("origin2").destination("destination2");
    }

    public static Trip getTripRandomSampleGenerator() {
        return new Trip()
            .id(longCount.incrementAndGet())
            .name(UUID.randomUUID().toString())
            .origin(UUID.randomUUID().toString())
            .destination(UUID.randomUUID().toString());
    }
}
